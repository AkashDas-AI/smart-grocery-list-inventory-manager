import { Link } from 'react-router-dom';
import { FileQuestion, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui';
import { EmptyState } from '../components/common';

export default function NotFoundPage() {
  return (
    <div className="py-10">
      <EmptyState
        icon={<FileQuestion className="h-6 w-6" aria-hidden="true" />}
        title="404 — Page Not Found"
        description="The page you requested does not exist or may have been moved."
        action={
          <Link to="/dashboard">
            <Button
              variant="primary"
              leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
            >
              Back to Dashboard
            </Button>
          </Link>
        }
      />
    </div>
  );
}
