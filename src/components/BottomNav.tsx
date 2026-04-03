import { useLanguage } from "@/contexts/LanguageContext";
import { Home, ScanLine, Mic, Landmark, HeadphonesIcon, BarChart3 } from "lucide-react";

interface BottomNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const BottomNav = ({ activeTab, onTabChange }: BottomNavProps) => {
  const { t } = useLanguage();

  const tabs = [
    { id: "home", label: t("home"), icon: Home },
    { id: "scan", label: t("cropScan"), icon: ScanLine },
    { id: "prices", label: t("prices"), icon: BarChart3 },
    { id: "schemes", label: t("govSchemes"), icon: Landmark },
    { id: "helpline", label: t("helpline"), icon: HeadphonesIcon },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50">
      <div className="flex justify-around items-center py-2 px-1 max-w-lg mx-auto">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onTabChange(id)}
            className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-lg transition-all min-w-0 flex-1 ${
              activeTab === id
                ? "text-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon className={`w-5 h-5 ${activeTab === id ? "scale-110" : ""} transition-transform`} />
            <span className="text-[10px] font-semibold truncate w-full text-center">{label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};

export default BottomNav;
