import React, { useEffect } from "react";
import { useFormContext } from "../FormContext";
import { Layout, Table, Button, message, Modal, Select, Space, Tag, Avatar } from 'antd';
import { DeleteOutlined, UserOutlined, MailOutlined, CrownOutlined } from '@ant-design/icons';
import Sidebar from "../Dashboard/DashboardSettings";
import "../../Styles/PremiumManageUsers.css";

const { Header, Content } = Layout;
const { Option } = Select;

const ManageUsers = () => {
  const context = useFormContext();
  if (!context) {
    console.error("useFormContext is undefined");
    return null;
  }

  const { users, fetchUsersData, handleDeleteUser, handleUpdateUserRole } = context;

  useEffect(() => {
    if (!users || users.length === 0) {
      fetchUsersData();
    }
  }, [users, fetchUsersData]);

  const confirmDelete = (id) => {
    Modal.confirm({
      title: 'Delete User',
      content: 'Are you sure you want to delete this user? This action cannot be undone.',
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: () => handleDeleteUser(id),
    });
  };

  const handleRoleChange = async (id, role, originalRole) => {
    try {
      await handleUpdateUserRole(id, role);
      message.success(`User role updated to ${role}`);
    } catch (error) {
      message.error("Failed to update user role");
    }
  };

  const columns = [
    {
      title: 'User',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <div className="user-cell">
          <Avatar
            size={40}
            icon={<UserOutlined />}
            style={{
              background: record.role === 'admin'
                ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                : 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
            }}
          />
          <div className="user-info">
            <div className="user-name">{text}</div>
            <div className="user-email">
              <MailOutlined /> {record.email}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      render: (text, record) => (
        <Select
          defaultValue={text}
          onChange={(value) => handleRoleChange(record._id, value, text)}
          className="role-select"
          style={{ width: 120 }}
        >
          <Option value="user">
            <UserOutlined /> User
          </Option>
          <Option value="admin">
            <CrownOutlined /> Admin
          </Option>
        </Select>
      ),
    },
    {
      title: 'Status',
      key: 'status',
      render: (text, record) => (
        <Tag
          color={record.role === 'admin' ? 'purple' : 'blue'}
          style={{
            fontSize: '13px',
            padding: '4px 12px',
            borderRadius: '6px',
            fontWeight: 500
          }}
        >
          {record.role === 'admin' ? 'Administrator' : 'Regular User'}
        </Tag>
      ),
    },
    {
      title: 'Action',
      key: 'action',
      render: (text, record) => (
        <Button
          type="primary"
          danger
          icon={<DeleteOutlined />}
          onClick={() => confirmDelete(record._id)}
          className="delete-btn"
        >
          Delete
        </Button>
      ),
    },
  ];

  return (
    <Layout className="premium-users-layout">
      <Sidebar />
      <Layout>
        <Header className="premium-users-header">
          <div className="header-content">
            <h1 className="page-title">Manage Users</h1>
            <p className="page-subtitle">View and manage all registered users</p>
          </div>
        </Header>

        <Content className="premium-users-content">
          <div className="users-container">
            <div className="users-stats">
              <div className="stat-card">
                <div className="stat-value">{users?.length || 0}</div>
                <div className="stat-label">Total Users</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{users?.filter(u => u.role === 'admin').length || 0}</div>
                <div className="stat-label">Administrators</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{users?.filter(u => u.role === 'user').length || 0}</div>
                <div className="stat-label">Regular Users</div>
              </div>
            </div>

            <div className="table-card">
              <Table
                dataSource={users || []}
                columns={columns}
                rowKey={(record) => record._id}
                pagination={{
                  pageSize: 10,
                  showSizeChanger: true,
                  showTotal: (total) => `Total ${total} users`
                }}
                className="premium-table"
              />
            </div>
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

export default ManageUsers;
