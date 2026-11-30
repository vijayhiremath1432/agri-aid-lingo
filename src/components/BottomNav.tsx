import type { FC } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Home, ScanLine, Landmark, HeadphonesIcon, BarChart3 } from "lucide-react";

interface BottomNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const BottomNav: FC<BottomNavProps> = ({ activeTab, onTabChange }) => {
  const { t } = useLanguage();

  const tabs = [
    { id: "home", label: t("home"), icon: Home },
    { id: "scan", label: t("cropScan"), icon: ScanLine },
    { id: "prices", label: t("prices"), icon: BarChart3 },
    { id: "schemes", label: t("govSchemes"), icon: Landmark },
    { id: "helpline", label: t("helpline"), icon: HeadphonesIcon },
  ];

  return (
    <nav 
      role="navigation"
      aria-label="Bottom Navigation"
      className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-md border-t border-border z-50 safe-area-bottom shadow-lg"
    >
      <div className="flex justify-around items-center h-16 px-1 max-w-lg tablet:max-w-2xl mx-auto">
        {tabs.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => onTabChange(id)}
              aria-label={label}
              aria-current={isActive ? "page" : undefined}
              className={`flex flex-col items-center justify-center gap-1 py-1 px-1 rounded-xl transition-all min-w-0 flex-1 touch-target ${
                isActive
                  ? "text-primary font-bold"
                  : "text-muted-foreground hover:text-foreground active:scale-95"
              }`}
            >
              <div className={`p-1 rounded-full transition-colors ${isActive ? "bg-primary/10" : ""}`}>
                <Icon className={`w-5 h-5 sm:w-5.5 sm:h-5.5 ${isActive ? "scale-110 text-primary" : ""} transition-transform`} />
              </div>
              <span className="text-[10px] xs:text-[11px] font-semibold truncate w-full text-center leading-tight">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
