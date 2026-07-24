import { useState } from "react";
import useAuthStore from "../store/authStore";
import { updateProfile, updatePassword } from "../services/userService";
import useToastStore from "../store/toastStore";
import TelegramBotLink from "../components/TelegramBotLink";

const Profile = () => {
  const user = useAuthStore((s) => s.user);
  const showToast = useToastStore((s) => s.showToast);
  const isAdmin = user?.role === "admin";

  const [name, setName] = useState(user?.name || "");
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [savingPassword, setSavingPassword] = useState(false);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast("Name cannot be empty", "error");
      return;
    }
    setSavingProfile(true);
    try {
      const { data } = await updateProfile({ name });
      // Keep local auth state / localStorage in sync with the new name
      const stored = JSON.parse(localStorage.getItem("user") || "{}");
      localStorage.setItem(
        "user",
        JSON.stringify({ ...stored, name: data.data.name }),
      );
      showToast("Profile updated successfully", "success");
    } catch (err) {
      showToast(
        err.response?.data?.message || "Failed to update profile",
        "error",
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const validatePasswordForm = () => {
    const errs = {};
    if (!passwordForm.currentPassword)
      errs.currentPassword = "Current password is required";
    if (!passwordForm.newPassword)
      errs.newPassword = "New password is required";
    else if (passwordForm.newPassword.length < 6)
      errs.newPassword = "Must be at least 6 characters";
    if (passwordForm.confirmNewPassword !== passwordForm.newPassword)
      errs.confirmNewPassword = "Passwords do not match";
    setPasswordErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!validatePasswordForm()) return;

    setSavingPassword(true);
    try {
      await updatePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      showToast("Password updated successfully", "success");
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmNewPassword: "",
      });
    } catch (err) {
      showToast(
        err.response?.data?.message || "Failed to update password",
        "error",
      );
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Profile</h1>

      <div className="p-6 space-y-4 bg-white border border-gray-200 dark:bg-gray-800 rounded-xl dark:border-gray-700">
        <div className="flex items-center gap-4">
          <div className="flex items-center justify-center w-16 h-16 text-2xl font-bold text-white bg-indigo-600 rounded-full">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-lg font-semibold">{user?.name}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {user?.email}
            </p>
            <p className="mt-1 text-xs text-gray-400 capitalize dark:text-gray-500">
              {user?.role} account
            </p>
          </div>
        </div>
        {isAdmin && (
          <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
            <TelegramBotLink />
          </div>
        )}
      </div>

      {/* Edit name */}
      <form
        onSubmit={handleProfileSubmit}
        className="p-6 space-y-4 bg-white border border-gray-200 dark:bg-gray-800 rounded-xl dark:border-gray-700"
      >
        <h2 className="font-semibold">Edit profile</h2>
        <div>
          <label className="block mb-1 text-sm font-medium">Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg dark:border-gray-600 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <button
          type="submit"
          disabled={savingProfile}
          className="px-4 py-2 text-sm font-medium text-white transition bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-60"
        >
          {savingProfile ? "Saving..." : "Save changes"}
        </button>
      </form>

      {/* Change password */}
      <form
        onSubmit={handlePasswordSubmit}
        className="p-6 space-y-4 bg-white border border-gray-200 dark:bg-gray-800 rounded-xl dark:border-gray-700"
      >
        <h2 className="font-semibold">Change password</h2>

        {[
          { key: "currentPassword", label: "Current password" },
          { key: "newPassword", label: "New password" },
          { key: "confirmNewPassword", label: "Confirm new password" },
        ].map((field) => (
          <div key={field.key}>
            <label className="block mb-1 text-sm font-medium">
              {field.label}
            </label>
            <input
              type="password"
              value={passwordForm[field.key]}
              onChange={(e) =>
                setPasswordForm({
                  ...passwordForm,
                  [field.key]: e.target.value,
                })
              }
              className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg dark:border-gray-600 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {passwordErrors[field.key] && (
              <p className="mt-1 text-xs text-red-500">
                {passwordErrors[field.key]}
              </p>
            )}
          </div>
        ))}

        <button
          type="submit"
          disabled={savingPassword}
          className="px-4 py-2 text-sm font-medium text-white transition bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-60"
        >
          {savingPassword ? "Updating..." : "Update password"}
        </button>
      </form>
    </div>
  );
};

export default Profile;
