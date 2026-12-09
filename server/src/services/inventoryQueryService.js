import mongoose from 'mongoose';
import Inventory from '../models/Inventory.js';
import { getUtcTodayStart } from './alertService.js';

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const COOK_TONIGHT_CATEGORIES = Object.freeze([
  'Produce',
  'Dairy',
  'Protein & Meat',
]);
const HIGH_VALUE_THRESHOLD = 150;

export const ALERT_FILTERS = Object.freeze([
  'expired',
  'expiringSoon',
  'lowStock',
]);

export const INVENTORY_PRESETS = Object.freeze([
  'cookTonight',
  'quickRestock',
  'highValuePerishables',
]);

export const SORT_ALLOWLIST = Object.freeze([
  'expiryDate',
  'purchasePrice',
  'quantity',
]);

const SORT_SPECS = Object.freeze({
  expiryDate: { expiryDate: 1, _id: 1 },
  purchasePrice: { purchasePrice: -1, _id: 1 },
  quantity: { quantity: 1, _id: 1 },
});

const DEFAULT_SORT_SPEC = Object.freeze({
  expiryDate: 1,
  createdAt: -1,
  _id: 1,
});

export function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function normalizeTagsQuery(rawTags) {
  if (!rawTags) return [];
  const rawArray = Array.isArray(rawTags)
    ? rawTags
    : String(rawTags).split(',');

  const seen = new Set();
  const normalized = [];
  for (const entry of rawArray) {
    if (typeof entry !== 'string') continue;
    for (const part of entry.split(',')) {
      const tag = part.trim().toLowerCase();
      if (!tag || seen.has(tag)) continue;
      seen.add(tag);
      normalized.push(tag);
    }
  }
  return normalized;
}

export function getUtcDateBoundaries(referenceDate = new Date()) {
  const todayUtcStart = getUtcTodayStart(referenceDate);
  const fourDaysFromTodayUtc = new Date(
    todayUtcStart.getTime() + 4 * MS_PER_DAY
  );
  return { todayUtcStart, fourDaysFromTodayUtc };
}

function buildAlertCondition(alertType, { todayUtcStart, fourDaysFromTodayUtc }) {
  if (alertType === 'expired') {
    return {
      expiryDate: { $ne: null, $lt: todayUtcStart },
    };
  }
  if (alertType === 'expiringSoon') {
    return {
      expiryDate: {
        $ne: null,
        $gte: todayUtcStart,
        $lt: fourDaysFromTodayUtc,
      },
    };
  }
  if (alertType === 'lowStock') {
    return {
      $expr: { $lte: ['$quantity', '$minimumStock'] },
    };
  }
  return null;
}

function buildPresetCondition(preset, boundaries) {
  if (preset === 'cookTonight') {
    return {
      $and: [
        buildAlertCondition('expiringSoon', boundaries),
        { 'productDoc.category': { $in: COOK_TONIGHT_CATEGORIES } },
      ],
    };
  }
  if (preset === 'quickRestock') {
    return {
      $or: [
        buildAlertCondition('lowStock', boundaries),
        buildAlertCondition('expired', boundaries),
      ],
    };
  }
  if (preset === 'highValuePerishables') {
    return {
      $and: [
        { 'productDoc.tags': 'perishable' },
        { purchasePrice: { $gte: HIGH_VALUE_THRESHOLD } },
      ],
    };
  }
  return null;
}

export function resolveInventorySort({ sort, preset }) {
  if (sort && SORT_SPECS[sort]) {
    return SORT_SPECS[sort];
  }
  if (preset === 'cookTonight') {
    return { expiryDate: 1, _id: 1 };
  }
  if (preset === 'quickRestock') {
    return { 'productDoc.category': 1, 'productDoc.name': 1, _id: 1 };
  }
  return DEFAULT_SORT_SPEC;
}

export function buildInventoryFilterMatch(
  { search = '', location = '', category = '', tags = [], alert = '', preset = '' },
  referenceDate = new Date()
) {
  const boundaries = getUtcDateBoundaries(referenceDate);
  const clauses = [];

  const trimmedSearch = typeof search === 'string' ? search.trim() : '';
  if (trimmedSearch) {
    const pattern = new RegExp(escapeRegex(trimmedSearch), 'i');
    clauses.push({
      $or: [
        { 'productDoc.name': pattern },
        { 'productDoc.genericName': pattern },
        { 'productDoc.barcode': trimmedSearch },
      ],
    });
  }

  if (location) {
    clauses.push({ storageLocation: location });
  }

  if (category) {
    clauses.push({ 'productDoc.category': category });
  }

  if (Array.isArray(tags) && tags.length > 0) {
    clauses.push({ 'productDoc.tags': { $all: tags } });
  }

  if (alert) {
    const alertCond = buildAlertCondition(alert, boundaries);
    if (alertCond) clauses.push(alertCond);
  }

  if (preset) {
    const presetCond = buildPresetCondition(preset, boundaries);
    if (presetCond) clauses.push(presetCond);
  }

  if (clauses.length === 0) return null;
  if (clauses.length === 1) return clauses[0];
  return { $and: clauses };
}

export function buildInventoryAggregationPipeline({
  userId,
  page = 1,
  limit = 20,
  search = '',
  location = '',
  category = '',
  tags = [],
  alert = '',
  preset = '',
  sort = '',
  referenceDate = new Date(),
}) {
  const boundaries = getUtcDateBoundaries(referenceDate);
  const { todayUtcStart, fourDaysFromTodayUtc } = boundaries;
  const skip = (page - 1) * limit;

  const filterMatch = buildInventoryFilterMatch(
    { search, location, category, tags, alert, preset },
    referenceDate
  );
  const sortSpec = resolveInventorySort({ sort, preset });

  const filteredBranch = [
    ...(filterMatch ? [{ $match: filterMatch }] : []),
    { $sort: sortSpec },
    { $skip: skip },
    { $limit: limit },
  ];

  const countBranch = [
    ...(filterMatch ? [{ $match: filterMatch }] : []),
    { $count: 'total' },
  ];

  const summaryBranch = [
    {
      $group: {
        _id: null,
        totalItems: { $sum: 1 },
        lowStockCount: {
          $sum: { $cond: [{ $lte: ['$quantity', '$minimumStock'] }, 1, 0] },
        },
        expiringSoonCount: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $ne: ['$expiryDate', null] },
                  { $gte: ['$expiryDate', todayUtcStart] },
                  { $lt: ['$expiryDate', fourDaysFromTodayUtc] },
                ],
              },
              1,
              0,
            ],
          },
        },
        expiredCount: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $ne: ['$expiryDate', null] },
                  { $lt: ['$expiryDate', todayUtcStart] },
                ],
              },
              1,
              0,
            ],
          },
        },
      },
    },
  ];

  const userObjectId =
    userId instanceof mongoose.Types.ObjectId
      ? userId
      : new mongoose.Types.ObjectId(String(userId));

  return [
    { $match: { userId: userObjectId } },
    {
      $lookup: {
        from: 'groceryitems',
        localField: 'productId',
        foreignField: '_id',
        as: 'productDoc',
      },
    },
    {
      $unwind: {
        path: '$productDoc',
        preserveNullAndEmptyArrays: true,
      },
    },
    {
      $facet: {
        items: filteredBranch,
        totalCount: countBranch,
        summary: summaryBranch,
      },
    },
  ];
}

export async function queryUserInventory(
  params,
  { InventoryModel = Inventory, referenceDate = new Date() } = {}
) {
  const pipeline = buildInventoryAggregationPipeline({
    ...params,
    referenceDate,
  });

  const [result = {}] = await InventoryModel.aggregate(pipeline);
  const rawItems = Array.isArray(result.items) ? result.items : [];
  const totalItems = result.totalCount?.[0]?.total ?? 0;
  const rawSummary = result.summary?.[0];

  const summary = {
    totalItems: rawSummary?.totalItems ?? 0,
    lowStockCount: rawSummary?.lowStockCount ?? 0,
    expiringSoonCount: rawSummary?.expiringSoonCount ?? 0,
    expiredCount: rawSummary?.expiredCount ?? 0,
  };

  return {
    rawItems,
    totalItems,
    summary,
  };
}
