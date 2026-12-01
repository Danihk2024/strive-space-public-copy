import React from "react";
import bgLogo from '../../assets/logo.webp';
import { useLocation } from "react-router";
type LayoutProps = {
  children: React.ReactNode;
};

function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const isAuthPage = location.pathname === "/login" || location.pathname === "/signup";
  return (

    isAuthPage ? (
      <>
    <div className="flex flex-col min-h-screen bg-fixed bg-center bg-cover"
         style={{ 
          backgroundImage: `url(${bgLogo})` ,
          backgroundColor: 'rgba(0, 0, 0, 1)', 
         }}>
          <main>{children}</main></div>
           </>
  ) : (<>
    <div className="flex flex-col min-h-screen bg-fixed bg-center bg-cover"
         style={{ 
           backgroundImage: `url(${bgLogo})` ,
           backgroundColor: 'rgba(0, 0, 0, 1)', 
          }}>
          <main className="pt-16">{children}</main></div>
           </>
  )
  
    )
}

export default Layout;
