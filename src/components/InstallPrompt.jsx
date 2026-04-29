import { Download, Smartphone, X } from 'lucide-react';
import { useEffect, useState } from 'react';

function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
}

export default function InstallPrompt() {
  const [installEvent, setInstallEvent] = useState(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(() => localStorage.getItem('gym-modo-pro-install-dismissed') === '1');

  useEffect(() => {
    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setInstallEvent(event);
      if (!isDismissed && !isStandalone()) setIsVisible(true);
    };

    const handleInstalled = () => {
      setIsVisible(false);
      setInstallEvent(null);
      localStorage.setItem('gym-modo-pro-install-dismissed', '1');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, [isDismissed]);

  if (!isVisible || !installEvent) return null;

  const install = async () => {
    installEvent.prompt();
    await installEvent.userChoice;
    setIsVisible(false);
    setInstallEvent(null);
  };

  const dismiss = () => {
    localStorage.setItem('gym-modo-pro-install-dismissed', '1');
    setIsDismissed(true);
    setIsVisible(false);
  };

  return (
    <div className="fixed inset-x-0 bottom-24 z-[65] px-3 sm:bottom-6 sm:px-5">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-4 rounded-2xl border border-mint/25 bg-[#071014]/95 p-4 shadow-[0_24px_80px_rgba(0,0,0,.55)] backdrop-blur">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-mint/10 text-mint">
            <Smartphone size={22} />
          </span>
          <div>
            <p className="text-sm font-black text-white">Instalar Gym Modo Pro</p>
            <p className="text-xs font-semibold text-slate-500">Abrela como app y conserva acceso rapido desde el celular.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={install}
            className="inline-flex items-center gap-2 rounded-lg border border-mint/30 bg-mint/10 px-4 py-3 text-sm font-extrabold text-mint transition hover:bg-mint/20"
          >
            <Download size={17} />
            Instalar
          </button>
          <button
            type="button"
            onClick={dismiss}
            className="grid h-11 w-11 place-items-center rounded-lg border border-slate-700 bg-white/5 text-slate-400 transition hover:border-red-400/40 hover:text-red-300"
            aria-label="Cerrar sugerencia de instalacion"
          >
            <X size={19} />
          </button>
        </div>
      </div>
    </div>
  );
}
