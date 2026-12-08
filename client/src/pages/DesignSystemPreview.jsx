import { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Info,
  Search,
  Plus,
  Layers,
} from 'lucide-react';
import {
  Button,
  Input,
  Select,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  Badge,
  Spinner,
  Modal,
} from '../components/ui';
import {
  PageHeader,
  SectionContainer,
  EmptyState,
} from '../components/common';

const PALETTE_SWATCHES = [
  { name: 'Primary 700', token: 'bg-primary-700', hex: '#047857' },
  { name: 'Primary 600', token: 'bg-primary-600', hex: '#059669' },
  { name: 'Primary 100', token: 'bg-primary-100', hex: '#d1fae5' },
  { name: 'Canvas', token: 'bg-surface-canvas border border-border-strong', hex: '#f8fafc' },
  { name: 'Success', token: 'bg-success-bg border border-success-border', hex: '#ecfdf5' },
  { name: 'Warning', token: 'bg-warning-bg border border-warning-border', hex: '#fffbeb' },
  { name: 'Danger', token: 'bg-danger-bg border border-danger-border', hex: '#fef2f2' },
  { name: 'Info', token: 'bg-info-bg border border-info-border', hex: '#eff6ff' },
];

const SAMPLE_SELECT_OPTIONS = [
  { value: 'option-a', label: 'Illustrative Option A' },
  { value: 'option-b', label: 'Illustrative Option B' },
  { value: 'option-c', label: 'Illustrative Option C' },
];

export default function DesignSystemPreview() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [sampleInput, setSampleInput] = useState('');
  const [sampleSelect, setSampleSelect] = useState('');

  return (
    <div className="min-h-screen bg-surface-canvas">
      <main className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6 lg:px-8">
        <PageHeader
          title="Design System Foundation"
          badge={<Badge variant="primary">Phase 2 · Task 1 Preview</Badge>}
          description="Temporary visual foundation demonstration for the Smart Grocery List & Inventory Manager. All controls below use illustrative placeholder content."
          actions={
            <Button
              variant="primary"
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setIsModalOpen(true)}
            >
              Open Modal Preview
            </Button>
          }
        />

        {/* Color Palette */}
        <SectionContainer
          title="Color Palette & Semantic Tokens"
          description="Fresh deep-green primary palette paired with accessible neutral surfaces and semantic status colors."
        >
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
            {PALETTE_SWATCHES.map((swatch) => (
              <Card key={swatch.name} padding="sm" className="space-y-2">
                <div className={`h-12 w-full rounded-md ${swatch.token}`} />
                <div>
                  <p className="text-xs font-semibold text-text-primary">{swatch.name}</p>
                  <p className="text-xs text-text-muted">{swatch.hex}</p>
                </div>
              </Card>
            ))}
          </div>
        </SectionContainer>

        {/* Typography & Badges */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <SectionContainer
            title="Typography Hierarchy"
            description="Consistent scale for page titles, section headings, body text, labels, and captions."
          >
            <Card className="space-y-3">
              <p className="text-2xl font-bold tracking-tight text-text-primary">
                Page Title (2xl / Bold)
              </p>
              <p className="text-lg font-semibold text-text-primary">
                Section Heading (lg / Semibold)
              </p>
              <p className="text-base font-semibold text-text-primary">
                Card Title (base / Semibold)
              </p>
              <p className="text-sm text-text-secondary">
                Body text uses readable secondary slate (#475569) with comfortable line height.
              </p>
              <p className="text-xs text-text-muted">
                Supporting / caption text (xs / Muted #64748b)
              </p>
            </Card>
          </SectionContainer>

          <SectionContainer
            title="Status Badges & Loading Indicator"
            description="Semantic badges and accessible spinner states."
          >
            <Card className="space-y-5">
              <div className="flex flex-wrap gap-2">
                <Badge variant="neutral">Neutral</Badge>
                <Badge variant="primary">Primary</Badge>
                <Badge variant="success">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Success
                </Badge>
                <Badge variant="warning">
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  Warning
                </Badge>
                <Badge variant="danger">
                  <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  Danger
                </Badge>
                <Badge variant="info">
                  <Info className="h-3.5 w-3.5" aria-hidden="true" />
                  Info
                </Badge>
              </div>
              <div className="flex items-center gap-4 border-t border-border-subtle pt-4">
                <Spinner size="sm" label="Small loading spinner" />
                <Spinner size="md" label="Medium loading spinner" />
                <Spinner size="lg" label="Large loading spinner" />
                <span className="text-xs text-text-secondary">
                  Accessible spinners with `role=&quot;status&quot;`
                </span>
              </div>
            </Card>
          </SectionContainer>
        </div>

        {/* Buttons */}
        <SectionContainer
          title="Button Variants & Sizes"
          description="Accessible keyboard-focusable buttons with loading and disabled states."
        >
          <Card className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary">Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger">Danger</Button>
              <Button variant="primary" loading>
                Loading
              </Button>
              <Button variant="outline" disabled>
                Disabled
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-3 border-t border-border-subtle pt-4">
              <Button size="sm" variant="primary">
                Small
              </Button>
              <Button size="md" variant="primary">
                Medium
              </Button>
              <Button size="lg" variant="primary">
                Large
              </Button>
            </div>
          </Card>
        </SectionContainer>

        {/* Form Controls */}
        <SectionContainer
          title="Form Inputs & Validation States"
          description="Labeled inputs and select controls with hint and error associations."
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Default Input</CardTitle>
                  <CardDescription>With leading icon and hint</CardDescription>
                </div>
              </CardHeader>
              <Input
                label="Illustrative Search"
                placeholder="Type to test focus state..."
                value={sampleInput}
                onChange={(e) => setSampleInput(e.target.value)}
                leftIcon={<Search className="h-4 w-4" />}
                hint="Example helper text linked via aria-describedby."
              />
            </Card>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Error State</CardTitle>
                  <CardDescription>Accessible validation feedback</CardDescription>
                </div>
              </CardHeader>
              <Input
                label="Required Field"
                placeholder="Invalid example"
                defaultValue=""
                error="Illustrative validation error message."
              />
            </Card>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Select Control</CardTitle>
                  <CardDescription>Styled native select</CardDescription>
                </div>
              </CardHeader>
              <Select
                label="Illustrative Category"
                placeholder="Choose an option"
                options={SAMPLE_SELECT_OPTIONS}
                value={sampleSelect}
                onChange={(e) => setSampleSelect(e.target.value)}
                hint="Uses native keyboard navigation."
              />
            </Card>
          </div>
        </SectionContainer>

        {/* Empty State */}
        <SectionContainer
          title="Empty State Foundation"
          description="Reusable empty-state presentation for upcoming feature views."
        >
          <EmptyState
            icon={<Layers className="h-6 w-6" aria-hidden="true" />}
            title="Illustrative Empty State"
            description="Feature modules (grocery catalogue, inventory, shopping lists, alerts, and dashboard) will be implemented in subsequent tasks and phases."
            action={
              <Button variant="secondary" onClick={() => setIsModalOpen(true)}>
                Preview Dialog Component
              </Button>
            }
          />
        </SectionContainer>
      </main>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Modal Foundation Preview"
        description="Supports Escape key dismissal, backdrop click, and accessible ARIA attributes."
        footer={
          <>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={() => setIsModalOpen(false)}>
              Confirm
            </Button>
          </>
        }
      >
        <p className="text-sm text-text-secondary">
          This reusable dialog primitive will support confirmations and forms in later phases.
        </p>
      </Modal>
    </div>
  );
}
