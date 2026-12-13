// pages/customer/Profile.jsx - view and update profile
import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import api, { getErrorMessage } from "../../services/api";
import Message from "../../components/Message";
import { formatDate } from "../../utils/helpers";

function Profile() {
  const { user, setUser } = useAuth();

  const [formData, setFormData] = useState({
    name: user.name,
    phone: user.phone || "",
    address: user.address || "",
    currentPassword: "",
    newPassword: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (formData.newPassword && !formData.currentPassword) {
      setError("Enter your current password to set a new one");
      return;
    }

    setSaving(true);
    try {
      const res = await api.put("/users/profile", formData);
      setUser(res.data.user); // update the user everywhere in the app
      setSuccess("Profile updated successfully");
      setFormData({ ...formData, currentPassword: "", newPassword: "" });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h1 className="page-title left">My Profile</h1>
      <p className="hint">
        {user.email} • Member since {formatDate(user.createdAt)}
      </p>

      <form className="form-card" onSubmit={handleSubmit}>
        <Message type="error">{error}</Message>
        <Message type="success">{success}</Message>

        <div className="form-row">
          <div className="form-group">
            <label>Full Name</label>
            <input name="name" value={formData.name} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Phone Number</label>
            <input name="phone" value={formData.phone} onChange={handleChange} placeholder="03XX-XXXXXXX" />
          </div>
        </div>
        <div className="form-group">
          <label>Default Delivery Address</label>
          <textarea name="address" rows="2" value={formData.address} onChange={handleChange} />
        </div>

        <h3>Change Password (optional)</h3>
        <div className="form-row">
          <div className="form-group">
            <label>Current Password</label>
            <input type="password" name="currentPassword" value={formData.currentPassword} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>New Password</label>
            <input type="password" name="newPassword" value={formData.newPassword} onChange={handleChange} />
          </div>
        </div>

        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}

export default Profile;
