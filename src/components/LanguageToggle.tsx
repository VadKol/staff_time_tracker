import { Button } from '@/components/ui/button';
import { useLocale } from '@/contexts/LocaleContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function LanguageToggle() {
  const { locale, setLocale, t } = useLocale();

  const getFlag = (locale: string) => {
    const flags: Record<string, string> = {
      en: '🇬🇧',
      pl: '🇵🇱',
      de: '🇩🇪',
      uk: '🇺🇦',
      cs: '🇨🇿',
    };
    return flags[locale] || '🌐';
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="text-lg">
          {getFlag(locale)}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setLocale('en')}>
          🇬🇧 English
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setLocale('pl')}>
          🇵🇱 Polski
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setLocale('de')}>
          🇩🇪 Deutsch
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setLocale('uk')}>
          🇺🇦 Українська
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setLocale('cs')}>
          🇨🇿 Čeština
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}