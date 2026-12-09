import mongoose from 'mongoose';
import Inventory from '../models/Inventory.js';
import Transaction from '../models/Transaction.js';
import { getUtcDateBoundaries } from './inventoryQueryService.js';

const DASHBOARD_LIST_LIMIT = 5;

export function buildDashboardInventoryPipeline({
  userId,
  referenceDate = new Date(),
}) {
  const { todayUtcStart, fourDaysFromTodayUtc } =
    getUtcDateBoundaries(referenceDate);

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
        summary: [
          {
            $group: {
              _id: null,
              totalItems: { $sum: 1 },
              lowStockCount: {
                $sum: {
                  $cond: [{ $lte: ['$quantity', '$minimumStock'] }, 1, 0],
                },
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
        ],
        categoryDistribution: [
          {
            $group: {
              _id: { $ifNull: ['$productDoc.category', 'Uncategorized'] },
              items: { $sum: 1 },
            },
          },
          { $sort: { items: -1, _id: 1 } },
        ],
        storageDistribution: [
          {
            $group: {
              _id: '$storageLocation',
              items: { $sum: 1 },
            },
          },
          { $sort: { items: -1, _id: 1 } },
        ],
        expiringItems: [
          {
            $match: {
              expiryDate: { $ne: null, $lt: fourDaysFromTodayUtc },
            },
          },
          { $sort: { expiryDate: 1, _id: 1 } },
          { $limit: DASHBOARD_LIST_LIMIT },
        ],
        lowStockItems: [
          {
            $match: {
              $expr: { $lte: ['$quantity', '$minimumStock'] },
            },
          },
          { $sort: { quantity: 1, _id: 1 } },
          { $limit: DASHBOARD_LIST_LIMIT },
        ],
      },
    },
  ];
}

function formatExpiringItem(doc, todayUtcStart) {
  const expiryDate =
    doc.expiryDate instanceof Date
      ? doc.expiryDate
      : doc.expiryDate
        ? new Date(doc.expiryDate)
        : null;
  const isExpired =
    expiryDate instanceof Date &&
    !Number.isNaN(expiryDate.getTime()) &&
    expiryDate < todayUtcStart;

  return {
    id: doc._id.toString(),
    name: doc.productDoc?.name || 'Catalogue Product',
    category: doc.productDoc?.category || 'Uncategorized',
    quantity: doc.quantity,
    unit: doc.productDoc?.unit || 'units',
    storageLocation: doc.storageLocation,
    expiryDate: expiryDate ? expiryDate.toISOString().slice(0, 10) : null,
    status: isExpired ? 'Expired' : 'Expiring Soon',
  };
}

function formatLowStockItem(doc) {
  return {
    id: doc._id.toString(),
    name: doc.productDoc?.name || 'Catalogue Product',
    category: doc.productDoc?.category || 'Uncategorized',
    quantity: doc.quantity,
    minimumStock: doc.minimumStock,
    unit: doc.productDoc?.unit || 'units',
    storageLocation: doc.storageLocation,
  };
}

function formatActivity(tx) {
  const populatedProduct =
    tx.productId && typeof tx.productId === 'object' && tx.productId._id
      ? tx.productId
      : null;

  return {
    id: tx._id.toString(),
    inventoryId: tx.inventoryId.toString(),
    type: tx.type,
    productName: populatedProduct?.name || 'Inventory item',
    unit: populatedProduct?.unit || 'units',
    quantityChange: tx.quantityChange,
    previousQuantity: tx.previousQuantity,
    newQuantity: tx.newQuantity,
    note: tx.note ?? '',
    createdAt: tx.createdAt,
  };
}

export async function getUserDashboardSummary(
  userId,
  {
    InventoryModel = Inventory,
    TransactionModel = Transaction,
    referenceDate = new Date(),
  } = {}
) {
  const { todayUtcStart } = getUtcDateBoundaries(referenceDate);
  const pipeline = buildDashboardInventoryPipeline({ userId, referenceDate });

  const [[facetResult = {}], recentTxDocs] = await Promise.all([
    InventoryModel.aggregate(pipeline),
    TransactionModel.find({ userId })
      .populate('productId', 'name unit')
      .sort({ createdAt: -1 })
      .limit(DASHBOARD_LIST_LIMIT),
  ]);

  const rawSummary = facetResult.summary?.[0];
  const summary = {
    totalItems: rawSummary?.totalItems ?? 0,
    lowStockCount: rawSummary?.lowStockCount ?? 0,
    expiringSoonCount: rawSummary?.expiringSoonCount ?? 0,
    expiredCount: rawSummary?.expiredCount ?? 0,
  };

  const categoryDistribution = (facetResult.categoryDistribution || []).map(
    (entry) => ({
      category: entry._id,
      items: entry.items,
    })
  );

  const storageDistribution = (facetResult.storageDistribution || []).map(
    (entry) => ({
      location: entry._id,
      items: entry.items,
    })
  );

  const expiringItems = (facetResult.expiringItems || []).map((doc) =>
    formatExpiringItem(doc, todayUtcStart)
  );

  const lowStockItems = (facetResult.lowStockItems || []).map(
    formatLowStockItem
  );

  const recentActivity = (recentTxDocs || []).map(formatActivity);

  return {
    summary,
    categoryDistribution,
    storageDistribution,
    expiringItems,
    lowStockItems,
    recentActivity,
  };
}
