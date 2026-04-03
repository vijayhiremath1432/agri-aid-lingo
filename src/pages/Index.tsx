import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import LanguageSelector from "@/components/LanguageSelector";
import BottomNav from "@/components/BottomNav";
import HomeTab from "@/components/HomeTab";
import CropScanTab from "@/components/CropScanTab";
import VoiceTab from "@/components/VoiceTab";
import SchemesTab from "@/components/SchemesTab";
import HelplineTab from "@/components/HelplineTab";
import MandiPriceTracker from "@/components/MandiPriceTracker";

const Index = () => {
  const { isLanguageSelected } = useLanguage();
  const [activeTab, setActiveTab] = useState("home");

  if (!isLanguageSelected) {
    return <LanguageSelector />;
  }

  const renderTab = () => {
    switch (activeTab) {
      case "home": return <HomeTab onTabChange={setActiveTab} />;
      case "scan": return <CropScanTab />;
      case "voice": return <VoiceTab />;
      case "schemes": return <SchemesTab />;
      case "helpline": return <HelplineTab />;
      case "prices": return <MandiPriceTracker />;
      default: return <HomeTab onTabChange={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-background max-w-lg mx-auto">
      {renderTab()}
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
};

export default Index;
