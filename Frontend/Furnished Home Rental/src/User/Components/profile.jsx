import React, { useContext, useState, useEffect } from 'react';
import { UserContext } from '../Context/UserContext';
import { useNavigate } from 'react-router-dom';
import { ToastContainer, toast, Slide } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Card, Button, Modal, Avatar, Spin, Form, Input, Tooltip, Divider } from 'antd';
import { UserOutlined, EditOutlined, LogoutOutlined, CheckCircleTwoTone, SettingOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import { getUserProfile, logoutUser, updateUserProfile } from './API/userprofile';
import '../../Styles/ProfilePage.css';

const Profile = () => {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editFormLoading, setEditFormLoading] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [form] = Form.useForm();
  const { user, setUser } = useContext(UserContext);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchProfile = async () => {
    setProfileLoading(true);
    try {
      const data = await getUserProfile();
      console.log("Raw response from backend:", data);
      let userProfileArr = [];
      if (Array.isArray(data)) {
        // unlikely, but handle array of objects with .user property
        userProfileArr = data.map(d => d.user || d);
      } else if (data && data.user) {
        userProfileArr = [data.user];
      } else {
        userProfileArr = [data];
      }
      setProfiles(userProfileArr);
      userProfileArr.forEach((profile, idx) => {
        console.log(`Profile[${idx}]:`, profile);
      });
      setUser(userProfileArr[0]);
      console.log("Profile data fetched successfully:", userProfileArr);
    } catch (error) {
      toast.error("Failed to load profile", { position: "top-right", autoClose: 4000, transition: Slide });
    } finally {
      setProfileLoading(false);
    }
  };

  // Show custom logout modal
  const showLogoutModal = () => {
    setSettingsOpen(false);
    setLogoutOpen(true);
  };

  // Confirm actual logout
  const confirmLogout = async () => {
    setLogoutOpen(false);
    try {
      await logoutUser();
      setUser(null);
      toast.success("Logout successful!", { position: "top-right", autoClose: 4000, transition: Slide });
      navigate("/login");
    } catch (error) {
      toast.error("Error during logout!", { position: "top-right", autoClose: 4000, transition: Slide });
    }
  };

  // Only display these fields
  const displayFields = [
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "phone", label: "Phone" },
    { key: "country", label: "Country" },
    { key: "username", label: "Username" },
    { key: "role", label: "Role" },
    { key: "createdAt", label: "Joined" }
  ];

  // Handler for edit profile form submit
  const handleEditProfile = () => {
    form.setFieldsValue(profiles[0]);
    setEditing(true);
  };

  const handleEditSubmit = async (values) => {
    setEditFormLoading(true);
    try {
      const updated = await updateUserProfile(values);
      // Update local state
      setProfiles([updated]);
      setUser(updated);
      toast.success("Profile updated!", { position: "top-right", autoClose: 4000, transition: Slide });
      setEditing(false);
    } catch (error) {
      toast.error("Failed to update profile!", { position: "top-right", autoClose: 4000, transition: Slide });
    } finally {
      setEditFormLoading(false);
    }
  };

  if (profileLoading) {
    return (
      <div className="profile-loading-container">
        <Spin size="large" />
      </div>
    );
  }

  if (!profiles || profiles.length === 0) {
    return (
      <div className="profile-empty-state">
        <Card className="profile-card-empty">
          <p style={{ fontSize: 18, color: "#888" }}>No profile data found.</p>
          <Button type="primary" onClick={fetchProfile} style={{ marginTop: 16 }}>
            Reload
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="profile-fullpage-layout">
      {/* Sidebar */}
      <div className="profile-sidebar">
        <div className="profile-avatar-container">
          <Avatar
            size={120}
            src={profiles[0]?.avatarUrl || undefined}
            icon={<UserOutlined />}
            className="profile-avatar"
          />
          {profiles[0]?.isVerified && (
            <Tooltip title="Verified">
              <CheckCircleTwoTone
                twoToneColor="#1890ff"
                className="profile-verified-icon"
              />
            </Tooltip>
          )}
        </div>
        <div className="profile-sidebar-name">
          {profiles[0]?.name || "User"}
        </div>
        <div className="profile-sidebar-email">
          {profiles[0]?.email}
        </div>

        <button
          className="profile-sidebar-btn btn-edit-profile"
          onClick={handleEditProfile}
          disabled={editing}
        >
          <EditOutlined /> Edit Profile
        </button>

        <button
          className="profile-sidebar-btn btn-settings"
          onClick={() => setSettingsOpen(true)}
        >
          <SettingOutlined /> Settings
        </button>
      </div>

      {/* Main Content */}
      <div className="profile-main-content">
        {profiles.map((profile, idx) => (
          <div key={profile.id || idx} className="profile-card">
            {/* Card Header with Avatar and Name */}
            <div className="profile-card-header">
              <div style={{ position: "relative" }}>
                <Avatar
                  size={80}
                  src={profile.avatarUrl || undefined}
                  icon={<UserOutlined />}
                  className="profile-card-avatar-small"
                />
              </div>
              <div>
                <div className="profile-card-name-large">
                  {profile.name || "User"}
                </div>
                <div className="profile-card-email-small">
                  {profile.email}
                </div>
              </div>
            </div>
            {/* Card Body with Details */}
            <div className="profile-card-body">
              {displayFields.map(field => (
                profile[field.key] ? (
                  <div key={field.key} className="profile-info-row">
                    <span className="profile-info-label">
                      {field.label}:
                    </span>
                    <span className="profile-info-value">
                      {field.key === "createdAt"
                        ? new Date(profile.createdAt).toLocaleDateString()
                        : profile[field.key]}
                    </span>
                  </div>
                ) : null
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Edit Profile Form Modal */}
      <Modal
        title={<span className="profile-modal-title">Edit Profile</span>}
        open={editing}
        onCancel={() => setEditing(false)}
        footer={null}
        destroyOnClose
        centered
        className="profile-modal"
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleEditSubmit}
          className="profile-form"
        >
          {displayFields.filter(f => f.key !== "createdAt" && f.key !== "role").map(field => (
            <Form.Item
              key={field.key}
              label={field.label}
              name={field.key}
              rules={[
                { required: true, message: `Please enter your ${field.label.toLowerCase()}` }
              ]}
              className="profile-form-item"
            >
              <Input
                disabled={field.key === "username"}
                size="large"
                className="profile-form-input"
              />
            </Form.Item>
          ))}
          <div style={{ marginTop: 20 }}>
            <button
              type="submit"
              className="profile-btn-save"
              disabled={editFormLoading}
            >
              {editFormLoading ? "Saving..." : "Save Changes"}
            </button>
            <button
              type="button"
              className="profile-btn-cancel"
              onClick={() => setEditing(false)}
            >
              Cancel
            </button>
          </div>
        </Form>
      </Modal>

      {/* Settings Modal with Logout button */}
      <Modal
        title={<span className="profile-modal-title">Settings</span>}
        open={settingsOpen}
        onCancel={() => setSettingsOpen(false)}
        footer={null}
        centered
        className="profile-modal"
      >
        <button
          className="profile-sidebar-btn btn-settings"
          onClick={showLogoutModal}
          style={{ marginTop: 20, color: '#ff4d4f', borderColor: '#ff4d4f' }}
        >
          <LogoutOutlined /> Logout
        </button>
      </Modal>

      {/* Logout confirmation modal */}
      <Modal
        open={logoutOpen}
        footer={null}
        centered
        onCancel={() => setLogoutOpen(false)}
        title={<span className="profile-modal-title"><ExclamationCircleOutlined style={{ marginRight: 10, color: "#faad14" }} />Confirm Logout</span>}
        className="profile-modal"
      >
        <div className="profile-logout-text">
          Are you sure you want to logout?
        </div>
        <div className="profile-logout-buttons">
          <button
            className="profile-btn-save"
            style={{ background: '#ff4d4f' }}
            onClick={confirmLogout}
          >
            Logout
          </button>
          <button
            className="profile-btn-cancel"
            onClick={() => setLogoutOpen(false)}
          >
            Cancel
          </button>
        </div>
      </Modal>
      <ToastContainer />
    </div>
  );
};

export default Profile;
