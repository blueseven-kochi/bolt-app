import { useState } from "react";
import { ParentProvider, useParent } from "./components/ParentContext";
import { ProfileSetup } from "./components/ProfileSetup";
import { Dashboard } from "./components/Dashboard";
import { ChildManagement } from "./components/ChildManagement";
import { ClassRegistration } from "./components/ClassRegistration";
import { MyRegistrations } from "./components/MyRegistrations";

function AppContent() {
  const { parent } = useParent();
  const [currentPage, setCurrentPage] = useState("dashboard");

  if (!parent) {
    return <ProfileSetup />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return <Dashboard onNavigate={setCurrentPage} />;
      case "children":
        return <ChildManagement onNavigate={setCurrentPage} />;
      case "registration":
        return <ClassRegistration onNavigate={setCurrentPage} />;
      case "myregistrations":
        return <MyRegistrations onNavigate={setCurrentPage} />;
      default:
        return <Dashboard onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {currentPage !== "dashboard" && (
        <header className="bg-white border-b">
          <div className="max-w-6xl mx-auto px-4 py-4">
            <button
              onClick={() => setCurrentPage("dashboard")}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              ← ホームに戻る
            </button>
          </div>
        </header>
      )}
      <main className="max-w-6xl mx-auto px-4 py-8">
        {renderPage()}
      </main>
    </div>
  );
}

function App() {
  return (
    <ParentProvider>
      <AppContent />
    </ParentProvider>
  );
}

export default App;
