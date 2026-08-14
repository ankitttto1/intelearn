import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ErrorBoundary } from "@/components/ErrorBoundary";

import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Settings from "./pages/Settings";
import TestApis from "./pages/TestApis";
import Progress from "./pages/Progress";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import { Landing } from "./pages/Landing";
import LearningGoal from "./pages/LearningGoal";
import Assessment from "./pages/Assessment";
import StudyPlan from "./pages/StudyPlan";
import MockTest from "./pages/MockTest";
import { GeneralChat } from "./components/GeneralChat";

const queryClient = new QueryClient();

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/landing" element={<Landing />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/dashboard/:id" element={<Dashboard />} />
              <Route path="/subject/:id" element={<Dashboard />} />
              <Route path="/subject/:id/upload" element={<Dashboard />} />
              <Route path="/subject/:id/topic/:topicId" element={<Dashboard />} />
              <Route path="/topic/:topicId" element={<Dashboard />} />
              <Route path="/chat" element={<GeneralChat />} />
              <Route path="/chat/:conversationId" element={<GeneralChat />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/test-apis" element={<TestApis />} />
              <Route path="/progress" element={<Progress />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/learning-goal" element={<LearningGoal />} />
              <Route path="/assessment" element={<Assessment />} />
              <Route path="/study-plan" element={<StudyPlan />} />
              <Route path="/mock-test" element={<MockTest />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
