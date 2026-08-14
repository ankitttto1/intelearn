import { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, 
  Brain, 
  BarChart3, 
  User, 
  Settings,
  ChevronDown,
  ChevronRight,
  CalendarDays,
  Target
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  useSidebar,
} from "@/components/ui/sidebar";
import { useAuth } from "@/hooks/useAuth";

const sidebarMenuItems = [
  {
    section: "Core",
    items: [
      { 
        icon: LayoutDashboard, 
        label: "Dashboard", 
        path: "/dashboard",
        exact: true 
      },
      { 
        icon: Brain, 
        label: "Study Assistant", 
        path: "/chat" 
      }
    ]
  },
  {
    section: "Tools", 
    items: [
      { 
        icon: BarChart3, 
        label: "Analytics", 
        path: "/progress" 
      },
      {
        icon: CalendarDays,
        label: "Study Plan",
        path: "/study-plan"
      },
      {
        icon: Target,
        label: "Mock Test",
        path: "/mock-test"
      }
    ]
  },
  {
    section: "Account",
    items: [
      { 
        icon: User, 
        label: "Profile", 
        path: "/profile" 
      },
      { 
        icon: Settings, 
        label: "Settings", 
        path: "/settings" 
      }
    ]
  }
];

export function DesktopSidebar() {
  const { state } = useSidebar();
  const location = useLocation();
  const [expandedSections, setExpandedSections] = useState<string[]>(["Core", "Tools", "Account"]);

  const currentPath = location.pathname;
  const isCollapsed = state === "collapsed";

  const isActive = (path: string, exact?: boolean) => {
    if (exact) {
      return currentPath === path || (path === "/dashboard" && currentPath === "/");
    }
    return currentPath.startsWith(path);
  };

  const getActiveSection = () => {
    for (const section of sidebarMenuItems) {
      for (const item of section.items) {
        if (isActive(item.path, item.exact)) {
          return section.section;
        }
      }
    }
    return "Core";
  };

  const toggleSection = (sectionName: string) => {
    setExpandedSections(prev => 
      prev.includes(sectionName) 
        ? prev.filter(s => s !== sectionName)
        : [...prev, sectionName]
    );
  };

  useEffect(() => {
    // Keep the active section expanded only if sidebar is not collapsed
    if (!isCollapsed) {
      const activeSection = getActiveSection();
      if (!expandedSections.includes(activeSection)) {
        setExpandedSections(prev => [...prev, activeSection]);
      }
    }
  }, [currentPath, isCollapsed]);

  return (
    <Sidebar
      className={`${isCollapsed ? "w-16 min-w-16" : "w-64"} flex-shrink-0 z-50`}
      collapsible="icon"
    >
      <SidebarHeader className={`border-b border-border h-16 flex items-center ${isCollapsed ? 'justify-center' : 'px-4'}`}>
        <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'}`}>
          <img 
            src="/favicon.ico" 
            alt="Intelearn Logo" 
            className="h-11 w-11 object-contain flex-shrink-0"
          />
          {!isCollapsed && (
            <div className="animate-fade-in">
              <h2 className="text-xl font-bold text-foreground leading-none">Intelearn</h2>
            </div>
          )}
          {isCollapsed && (
            <div className="sr-only">
              <h2 className="text-xl font-bold text-foreground">Intelearn</h2>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className={isCollapsed ? "p-1" : "px-3 pt-1 pb-3"}>
        {sidebarMenuItems.map((section) => {
          const isExpanded = expandedSections.includes(section.section);
          const hasActiveItem = section.items.some(item => isActive(item.path, item.exact));

          return (
            <SidebarGroup key={section.section} className={isCollapsed ? "mb-2" : "mb-4"}>
              <SidebarGroupLabel 
                className={`
                  flex items-center justify-between cursor-pointer hover:text-foreground
                  transition-colors rounded-md hover:bg-accent/50
                  ${isCollapsed ? 'py-1 px-1' : 'py-2 px-2'}
                  ${hasActiveItem ? 'text-primary' : 'text-muted-foreground'}
                `}
                onClick={() => toggleSection(section.section)}
              >
                {!isCollapsed && (
                  <>
                    <span className="font-medium">{section.section}</span>
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </>
                )}
              </SidebarGroupLabel>

              {(isExpanded || isCollapsed) && (
                <SidebarGroupContent>
                  <SidebarMenu>
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      const active = isActive(item.path, item.exact);
                      
                      return (
                        <SidebarMenuItem key={item.path}>
                          <SidebarMenuButton asChild>
                            <NavLink
                              to={item.path}
                              className={`
                                flex items-center rounded-lg transition-all duration-200
                                ${isCollapsed 
                                  ? 'gap-0 px-2 py-2 justify-center' 
                                  : 'gap-3 px-3 py-2.5'
                                }
                                ${active 
                                  ? 'bg-primary/10 text-primary border border-primary/20 font-medium' 
                                  : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
                                }
                              `}
                            >
                              <Icon className={`flex-shrink-0 ${isCollapsed ? 'w-5 h-5' : 'w-5 h-5'}`} />
                              {!isCollapsed && (
                                <div className="flex items-center justify-between w-full animate-fade-in">
                                  <span className="font-medium">{item.label}</span>
                                </div>
                              )}
                            </NavLink>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      );
                    })}
                  </SidebarMenu>
                </SidebarGroupContent>
              )}
            </SidebarGroup>
          );
        })}
      </SidebarContent>
    </Sidebar>
  );
}
