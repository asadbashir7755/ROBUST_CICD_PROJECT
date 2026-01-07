import React, { useState } from "react";
import { Layout, Menu, Drawer, Button } from 'antd';
import { Link, useLocation } from "react-router-dom";
import { FaUsers, FaBox, FaClipboardList, FaCog, FaBars } from "react-icons/fa";
import "../Adminstyles/DashboardSettings.css";

const { Sider } = Layout;

const Sidebar = () => {
  const [visible, setVisible] = useState(false);
  const location = useLocation();

  // Map routes to keys
  const menuItems = [
    { key: '/dashboard', icon: <FaUsers />, label: 'Manage Users' },
    { key: '/ManageItems', icon: <FaBox />, label: 'List Items' },
    { key: '/ShowItems', icon: <FaClipboardList />, label: 'Listed Items' },
    { key: '/profile', icon: <FaCog />, label: 'Settings' },
  ];

  const selectedKey = menuItems.find(item => location.pathname.startsWith(item.key))?.key || '/dashboard';

  const MenuContent = () => (
    <Menu
      mode="inline"
      selectedKeys={[selectedKey]}
      style={{ height: '100%', borderRight: 0 }}
      className="sidebar-menu"
      onClick={() => setVisible(false)}
    >
      {menuItems.map(item => (
        <Menu.Item key={item.key} icon={item.icon}>
          <Link to={item.key}>{item.label}</Link>
        </Menu.Item>
      ))}
    </Menu>
  );

  return (
    <>
      {/* Desktop Sider - Hidden on Mobile via CSS */}
      <div className="desktop-sider-wrapper">
        <Sider
          width={260}
          className="site-layout-background"
          breakpoint="lg"
          collapsedWidth="0"
          trigger={null}
          style={{
            height: '100vh',
            position: 'sticky',
            top: 0,
            left: 0,
            zIndex: 100,
            boxShadow: '2px 0 8px rgba(0,0,0,0.05)'
          }}
        >
          <div className="sidebar-logo-container">
            <span className="sidebar-logo-text">Admin Panel</span>
          </div>
          <MenuContent />
        </Sider>
      </div>

      {/* Mobile Toggle Button (Floating) - Hidden on Desktop via CSS */}
      <Button
        type="primary"
        shape="circle"
        icon={<FaBars size={20} />}
        size="large"
        onClick={() => setVisible(true)}
        className="mobile-sidebar-toggle"
      />

      {/* Mobile Drawer */}
      <Drawer
        title="Navigation"
        placement="left"
        onClose={() => setVisible(false)}
        open={visible}
        width={280}
        className="mobile-sidebar-drawer"
        bodyStyle={{ padding: 0 }}
      >
        <div>
          <div className="sidebar-logo-container">
            <span className="sidebar-logo-text">Admin Panel</span>
          </div>
          <MenuContent />
        </div>

      </Drawer>
    </>
  );
};

export default Sidebar;
