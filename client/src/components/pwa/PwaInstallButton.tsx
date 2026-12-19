import { Download } from 'lucide-react';
import { usePwa } from '../../context/PwaContext';
import { Button } from '../ui/Button';
import { showToast } from '../ui/Toast';

interface PwaInstallButtonProps {
  className?: string;
  fullWidth?: boolean;
  onAction?: () => void;
}

export function PwaInstallButton({
  className = '',
  fullWidth = false,
  onAction,
}: PwaInstallButtonProps) {
  const { canInstall, installMethod, promptInstall } = usePwa();

  if (!canInstall) {
    return null;
  }

  async function handleClick() {
    onAction?.();
    const outcome = await promptInstall();
    if (outcome === 'accepted') {
      showToast('VoltShare India is ready on your device.', 'success');
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => void handleClick()}
      className={`shrink-0 whitespace-nowrap border-emerald-200 text-emerald-800 hover:border-emerald-300 hover:bg-emerald-50 ${
        fullWidth ? 'w-full justify-center' : ''
      } ${className}`.trim()}
      aria-label={
        installMethod === 'ios'
          ? 'Install VoltShare app on iPhone or iPad'
          : 'Install VoltShare India app'
      }
    >
      <Download className="h-3.5 w-3.5" aria-hidden="true" />
      <span>Install App</span>
    </Button>
  );
}
