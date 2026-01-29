import React, { useState, useEffect } from "react";
import CardMenu from "components/card/CardMenu";
import Card from "components/card";
import { MdCheckCircle, MdCancel, MdVisibility, MdVerified, MdDelete } from "react-icons/md";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";
import { fetchAuthUsers, adminConfirmUser, fetchUserDetails, deleteCognitoUser, deleteDatabaseUser, signUpUser, confirmEmail, signIn, User, UserDetails } from "services/authApi";

const columnHelper = createColumnHelper<User>();

export default function AuthUsersTable() {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [data, setData] = React.useState<User[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userDetails, setUserDetails] = useState<UserDetails | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [confirmingUser, setConfirmingUser] = useState<User | null>(null);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [confirmMessage, setConfirmMessage] = useState<string | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createMessage, setCreateMessage] = useState<string | null>(null);
  const [createForm, setCreateForm] = useState({
    email: "",
    phoneNumber: "",
    password: "",
    name: "",
  });
  const [isOtpStep, setIsOtpStep] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpMessage, setOtpMessage] = useState<string | null>(null);
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newUserPhone, setNewUserPhone] = useState("");

  useEffect(() => {
    const loadUsers = async () => {
      try {
        setLoading(true);
        setError(null);
        const users = await fetchAuthUsers("+918285994903", "Ad@rsh15101996");
        setData(users);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load users");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, []);

  const columns = [
    columnHelper.accessor("name", {
      id: "name",
      header: () => (
        <p className="text-sm font-bold text-gray-600 dark:text-white">NAME</p>
      ),
      cell: (info) => (
        <p className="text-sm font-bold text-navy-700 dark:text-white">
          {info.getValue()}
        </p>
      ),
    }),
    columnHelper.accessor("phoneNumber", {
      id: "phoneNumber",
      header: () => (
        <p className="text-sm font-bold text-gray-600 dark:text-white">
          PHONE
        </p>
      ),
      cell: (info) => (
        <p className="text-sm font-bold text-navy-700 dark:text-white">
          {info.getValue()}
        </p>
      ),
    }),
    columnHelper.accessor("email", {
      id: "email",
      header: () => (
        <p className="text-sm font-bold text-gray-600 dark:text-white">
          EMAIL
        </p>
      ),
      cell: (info) => (
        <p className="text-sm font-bold text-navy-700 dark:text-white">
          {info.getValue() || "N/A"}
        </p>
      ),
    }),
    columnHelper.accessor("status", {
      id: "status",
      header: () => (
        <p className="text-sm font-bold text-gray-600 dark:text-white">
          STATUS
        </p>
      ),
      cell: (info) => (
        <div className="flex items-center">
          {info.getValue() === "CONFIRMED" ? (
            <MdCheckCircle className="text-green-500 me-1 dark:text-green-300" />
          ) : (
            <MdCancel className="text-red-500 me-1 dark:text-red-300" />
          )}
          <p className="text-sm font-bold text-navy-700 dark:text-white">
            {info.getValue()}
          </p>
        </div>
      ),
    }),
    columnHelper.accessor("enabled", {
      id: "enabled",
      header: () => (
        <p className="text-sm font-bold text-gray-600 dark:text-white">
          ENABLED
        </p>
      ),
      cell: (info) => (
        <div className="flex items-center">
          {info.getValue() ? (
            <MdCheckCircle className="text-green-500 me-1 dark:text-green-300" />
          ) : (
            <MdCancel className="text-red-500 me-1 dark:text-red-300" />
          )}
          <p className="text-sm font-bold text-navy-700 dark:text-white">
            {info.getValue() ? "Yes" : "No"}
          </p>
        </div>
      ),
    }),
    columnHelper.display({
      id: "actions",
      header: () => (
        <p className="text-sm font-bold text-gray-600 dark:text-white">
          ACTIONS
        </p>
      ),
      cell: (info) => (
        <div className="flex gap-3">
          <button
            onClick={async () => {
              setSelectedUser(info.row.original);
              setDetailLoading(true);
              setUserDetails(null);
              setIsDetailModalOpen(true);
              
              try {
                const details = await fetchUserDetails(
                  info.row.original.userId
                );
                setUserDetails(details);
              } catch (err) {
                console.error("Error fetching user details:", err);
                // Modal remains open but shows error message
              } finally {
                setDetailLoading(false);
              }
            }}
            className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors"
            title="View details"
          >
            <MdVisibility className="h-5 w-5" />
          </button>
          {info.row.original.status !== "CONFIRMED" && (
            <button
              onClick={() => {
                setConfirmingUser(info.row.original);
                setIsConfirmDialogOpen(true);
              }}
              className="text-green-600 dark:text-green-400 hover:text-green-800 dark:hover:text-green-300 transition-colors"
              title="Confirm user"
            >
              <MdVerified className="h-5 w-5" />
            </button>
          )}
          {info.row.original.status === "CONFIRMED" && (
            <button
              onClick={() => {
                setDeletingUser(info.row.original);
                setIsDeleteDialogOpen(true);
              }}
              className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 transition-colors"
              title="Delete user"
            >
              <MdDelete className="h-5 w-5" />
            </button>
          )}
        </div>
      ),
    }),
  ];

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
    },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    debugTable: true,
  });

  return (
    <Card extra={"w-full h-full px-6 pb-6 sm:overflow-x-auto"}>
      <div className="relative flex items-center justify-between pt-4">
        <div className="text-xl font-bold text-navy-700 dark:text-white">
          Auth Users
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setIsCreateModalOpen(true);
              setCreateForm({ email: "", phoneNumber: "", password: "", name: "" });
              setCreateMessage(null);
            }}
            className="bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 transition-colors text-sm"
          >
            Create User
          </button>
          <CardMenu />
        </div>
      </div>

      {loading && (
        <div className="mt-8 text-center">
          <p className="text-sm font-bold text-gray-600 dark:text-gray-400">
            Loading users...
          </p>
        </div>
      )}

      {error && (
        <div className="mt-8 text-center">
          <p className="text-sm font-bold text-red-600 dark:text-red-400">
            Error: {error}
          </p>
        </div>
      )}

      {!loading && !error && (
        <div className="mt-8 overflow-x-scroll xl:overflow-x-hidden">
          <table className="w-full">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id} className="!border-px !border-gray-400">
                  {headerGroup.headers.map((header) => {
                    return (
                      <th
                        key={header.id}
                        colSpan={header.colSpan}
                        onClick={header.column.getToggleSortingHandler()}
                        className="cursor-pointer border-b-[1px] border-gray-200 pt-4 pb-2 pr-4 text-start"
                      >
                        <div className="items-center justify-between text-xs text-gray-200">
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                          {{
                            asc: "",
                            desc: "",
                          }[header.column.getIsSorted() as string] ?? null}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>
            <tbody>
              {table
                .getRowModel()
                .rows.map((row) => {
                  return (
                    <tr key={row.id}>
                      {row.getVisibleCells().map((cell) => {
                        return (
                          <td
                            key={cell.id}
                            className="min-w-[150px] border-white/0 py-3  pr-4"
                          >
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext()
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete Dialog */}
      {isDeleteDialogOpen && deletingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <Card extra="w-full max-w-md mx-4">
            <div className="p-6">
              <h2 className="text-xl font-bold text-navy-700 dark:text-white mb-4">
                Delete User
              </h2>

              <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                Are you sure you want to permanently delete user{" "}
                <span className="font-bold">{deletingUser.name}</span> (
                {deletingUser.phoneNumber})? This action cannot be undone.
              </p>

              {deleteMessage && (
                <div
                  className={`mb-4 p-3 rounded text-sm ${
                    deleteMessage.includes("successfully")
                      ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200"
                      : "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200"
                  }`}
                >
                  {deleteMessage}
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setIsDeleteDialogOpen(false);
                    setDeletingUser(null);
                    setDeleteMessage(null);
                  }}
                  disabled={deleting}
                  className="flex-1 bg-gray-400 text-white font-bold py-2 px-4 rounded-lg hover:bg-gray-500 dark:bg-gray-600 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={async () => {
                    try {
                      setDeleting(true);
                      
                      // Delete from Database first
                      await deleteDatabaseUser(deletingUser.userId);
                      
                      // Then delete from Cognito
                      await deleteCognitoUser(deletingUser.userId);
                      
                      setDeleteMessage("User deleted successfully!");

                      // Reload data after 1.5 seconds
                      setTimeout(async () => {
                        try {
                          const users = await fetchAuthUsers(
                            "+918285994903",
                            "Ad@rsh15101996"
                          );
                          setData(users);
                          setIsDeleteDialogOpen(false);
                          setDeletingUser(null);
                          setDeleteMessage(null);
                        } catch (err) {
                          console.error("Error reloading data:", err);
                        }
                      }, 1500);
                    } catch (err) {
                      setDeleteMessage(
                        err instanceof Error ? err.message : "Failed to delete user"
                      );
                    } finally {
                      setDeleting(false);
                    }
                  }}
                  disabled={deleting}
                  className="flex-1 bg-red-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600 transition-colors disabled:opacity-50"
                >
                  {deleting ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Create User Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <Card extra="w-full max-w-md">
            <div className="p-6">
              <h2 className="text-xl font-bold text-navy-700 dark:text-white mb-6">
                Create New User
              </h2>

              {createMessage && (
                <div
                  className={`mb-4 p-3 rounded text-sm ${
                    createMessage.includes("successfully")
                      ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200"
                      : "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200"
                  }`}
                >
                  {createMessage}
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-2 block">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={createForm.email}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, email: e.target.value })
                    }
                    placeholder="Enter email"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-2 block">
                    Phone Number (Optional)
                  </label>
                  <input
                    type="tel"
                    value={createForm.phoneNumber}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, phoneNumber: e.target.value })
                    }
                    placeholder="Enter phone number"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-2 block">
                    Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={createForm.name}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, name: e.target.value })
                    }
                    placeholder="Enter full name"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-2 block">
                    Password <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="password"
                    value={createForm.password}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, password: e.target.value })
                    }
                    placeholder="Enter password"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <p className="text-xs text-gray-500 dark:text-gray-400">
                  * Either email or phone number is required
                </p>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => {
                    setIsCreateModalOpen(false);
                    setCreateForm({
                      email: "",
                      phoneNumber: "",
                      password: "",
                      name: "",
                    });
                    setCreateMessage(null);
                  }}
                  disabled={creating}
                  className="flex-1 bg-gray-400 text-white font-bold py-2 px-4 rounded-lg hover:bg-gray-500 dark:bg-gray-600 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={async () => {
                    try {
                      // Validation
                      if (!createForm.name.trim()) {
                        setCreateMessage("Name is required");
                        return;
                      }
                      if (!createForm.password.trim()) {
                        setCreateMessage("Password is required");
                        return;
                      }
                      if (!createForm.email.trim() && !createForm.phoneNumber.trim()) {
                        setCreateMessage("Either email or phone number is required");
                        return;
                      }

                      setCreating(true);
                      const result = await signUpUser(
                        createForm.password,
                        createForm.name,
                        createForm.email || undefined,
                        createForm.phoneNumber || undefined
                      );

                      // If email was provided, show OTP confirmation step
                      if (createForm.email.trim()) {
                        setNewUserEmail(createForm.email);
                        setNewUserPassword(createForm.password);
                        setNewUserPhone(createForm.phoneNumber);
                        setIsOtpStep(true);
                        setCreateMessage(null);
                        setOtpMessage("OTP has been sent to your email. Please enter the 6-digit code.");
                      } else {
                        // If only phone number, just sign them in directly
                        setCreateMessage("User created successfully! Signing in...");
                        
                        setTimeout(async () => {
                          try {
                            const loginResult = await signIn(
                              createForm.phoneNumber,
                              createForm.password
                            );
                            
                            // Save access token to localStorage
                            if (loginResult.tokens?.accessToken) {
                              localStorage.setItem('accessToken', loginResult.tokens.accessToken);
                              localStorage.setItem('idToken', loginResult.tokens.idToken);
                              localStorage.setItem('refreshToken', loginResult.tokens.refreshToken);
                            }

                            // Reload users list
                            const users = await fetchAuthUsers(
                              "+918285994903",
                              "Ad@rsh15101996"
                            );
                            setData(users);
                            setIsCreateModalOpen(false);
                            setCreateForm({
                              email: "",
                              phoneNumber: "",
                              password: "",
                              name: "",
                            });
                            setCreateMessage(null);
                          } catch (err) {
                            console.error("Error signing in:", err);
                            setCreateMessage("User created but failed to sign in automatically");
                          }
                        }, 2000);
                      }
                    } catch (err) {
                      setCreateMessage(
                        err instanceof Error ? err.message : "Failed to create user"
                      );
                    } finally {
                      setCreating(false);
                    }
                  }}
                  disabled={creating}
                  className="flex-1 bg-green-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-700 dark:bg-green-500 dark:hover:bg-green-600 transition-colors disabled:opacity-50"
                >
                  {creating ? "Creating..." : "Create"}
                </button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* OTP Confirmation Modal */}
      {isOtpStep && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <Card extra="w-full max-w-md">
            <div className="p-6">
              <h2 className="text-xl font-bold text-navy-700 dark:text-white mb-6">
                Verify Email
              </h2>

              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                An OTP has been sent to <span className="font-bold">{newUserEmail}</span>. Please enter the 6-digit code below.
              </p>

              {otpMessage && (
                <div
                  className={`mb-4 p-3 rounded text-sm ${
                    otpMessage.includes("successfully")
                      ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200"
                      : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-200"
                  }`}
                >
                  {otpMessage}
                </div>
              )}

              <div className="mb-6">
                <label className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-2 block">
                  6-Digit OTP
                </label>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  maxLength={6}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:border-blue-500 text-center text-2xl tracking-widest font-bold"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setIsOtpStep(false);
                    setOtp("");
                    setOtpMessage(null);
                    setNewUserEmail("");
                    setNewUserPassword("");
                    setNewUserPhone("");
                  }}
                  disabled={otpLoading}
                  className="flex-1 bg-gray-400 text-white font-bold py-2 px-4 rounded-lg hover:bg-gray-500 dark:bg-gray-600 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={async () => {
                    if (!otp || otp.length !== 6) {
                      setOtpMessage("Please enter a valid 6-digit OTP");
                      return;
                    }

                    try {
                      setOtpLoading(true);
                      setOtpMessage(null);

                      // Confirm email
                      await confirmEmail(newUserEmail, otp);
                      setOtpMessage("Email confirmed successfully! Signing in...");

                      // Sign in after a short delay
                      setTimeout(async () => {
                        try {
                          const loginResult = await signIn(
                            newUserPhone || newUserEmail,
                            newUserPassword
                          );

                          // Save tokens
                          if (loginResult.tokens?.accessToken) {
                            localStorage.setItem('accessToken', loginResult.tokens.accessToken);
                            localStorage.setItem('idToken', loginResult.tokens.idToken);
                            localStorage.setItem('refreshToken', loginResult.tokens.refreshToken);
                          }

                          // Reload users list
                          const users = await fetchAuthUsers(
                            "+918285994903",
                            "Ad@rsh15101996"
                          );
                          setData(users);

                          // Close all modals and reset
                          setIsCreateModalOpen(false);
                          setIsOtpStep(false);
                          setOtp("");
                          setOtpMessage(null);
                          setNewUserEmail("");
                          setNewUserPassword("");
                          setNewUserPhone("");
                          setCreateForm({
                            email: "",
                            phoneNumber: "",
                            password: "",
                            name: "",
                          });
                        } catch (err) {
                          setOtpMessage(
                            err instanceof Error ? err.message : "Failed to sign in"
                          );
                        }
                      }, 1500);
                    } catch (err) {
                      setOtpMessage(
                        err instanceof Error ? err.message : "Failed to confirm OTP"
                      );
                    } finally {
                      setOtpLoading(false);
                    }
                  }}
                  disabled={otpLoading || otp.length !== 6}
                  className="flex-1 bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 transition-colors disabled:opacity-50"
                >
                  {otpLoading ? "Verifying..." : "Verify OTP"}
                </button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Confirm Dialog */}
      {isConfirmDialogOpen && confirmingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <Card extra="w-full max-w-md mx-4">
            <div className="p-6">
              <h2 className="text-xl font-bold text-navy-700 dark:text-white mb-4">
                Confirm User
              </h2>

              <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                Are you sure you want to confirm user{" "}
                <span className="font-bold">{confirmingUser.name}</span> (
                {confirmingUser.phoneNumber})?
              </p>

              {confirmMessage && (
                <div
                  className={`mb-4 p-3 rounded text-sm ${
                    confirmMessage.includes("successfully")
                      ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200"
                      : "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200"
                  }`}
                >
                  {confirmMessage}
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setIsConfirmDialogOpen(false);
                    setConfirmingUser(null);
                    setConfirmMessage(null);
                  }}
                  disabled={confirming}
                  className="flex-1 bg-gray-400 text-white font-bold py-2 px-4 rounded-lg hover:bg-gray-500 dark:bg-gray-600 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={async () => {
                    try {
                      setConfirming(true);
                      const phoneNumber = confirmingUser?.attributes?.phone_number;
                      const email = confirmingUser?.email;
                      
                      await adminConfirmUser(phoneNumber, email);
                      setConfirmMessage("User confirmed successfully!");

                      // Reload data after 1.5 seconds
                      setTimeout(async () => {
                        try {
                          const users = await fetchAuthUsers(
                            "+918285994903",
                            "Ad@rsh15101996"
                          );
                          setData(users);
                          setIsConfirmDialogOpen(false);
                          setConfirmingUser(null);
                          setConfirmMessage(null);
                        } catch (err) {
                          console.error("Error reloading data:", err);
                        }
                      }, 1500);
                    } catch (err) {
                      setConfirmMessage(
                        err instanceof Error ? err.message : "Failed to confirm user"
                      );
                    } finally {
                      setConfirming(false);
                    }
                  }}
                  disabled={confirming}
                  className="flex-1 bg-green-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-700 dark:bg-green-500 dark:hover:bg-green-600 transition-colors disabled:opacity-50"
                >
                  {confirming ? "Confirming..." : "Confirm"}
                </button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Detail Modal */}
      {isDetailModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <Card extra="relative">
              <button
                onClick={() => {
                  setIsDetailModalOpen(false);
                  setUserDetails(null);
                }}
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 z-10"
              >
                <MdCancel className="h-6 w-6" />
              </button>

              <div className="p-6">
                <h2 className="text-2xl font-bold text-navy-700 dark:text-white mb-6">
                  User Details
                </h2>

                {detailLoading ? (
                  <div className="text-center py-8">
                    <p className="text-sm font-bold text-gray-600 dark:text-gray-400">
                      Loading user details...
                    </p>
                  </div>
                ) : userDetails ? (
                  <div className="space-y-6">
                    {/* Basic Information */}
                    <div className="border-b pb-6">
                      <h3 className="text-lg font-bold text-navy-700 dark:text-white mb-4">
                        Basic Information
                      </h3>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                        <div>
                          <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-1">
                            FULL NAME
                          </p>
                          <p className="text-sm font-bold text-navy-700 dark:text-white">
                            {userDetails.basicDetails?.fullName || "N/A"}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-1">
                            GENDER
                          </p>
                          <p className="text-sm font-bold text-navy-700 dark:text-white">
                            {userDetails.basicDetails?.gender || "N/A"}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-1">
                            AGE
                          </p>
                          <p className="text-sm font-bold text-navy-700 dark:text-white">
                            {userDetails.basicDetails?.age || "N/A"}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-1">
                            BIRTH DATE
                          </p>
                          <p className="text-sm font-bold text-navy-700 dark:text-white">
                            {userDetails.basicDetails?.birthDate || "N/A"}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-1">
                            CITY
                          </p>
                          <p className="text-sm font-bold text-navy-700 dark:text-white">
                            {userDetails.basicDetails?.city || "N/A"}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-1">
                            CATEGORY
                          </p>
                          <p className="text-sm font-bold text-navy-700 dark:text-white">
                            {userDetails.basicDetails?.category?.join(", ") || "N/A"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Contact Details */}
                    {userDetails.contactDetails && (
                      <div className="border-b pb-6">
                        <h3 className="text-lg font-bold text-navy-700 dark:text-white mb-4">
                          Contact Details
                        </h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                          <div>
                            <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-1">
                              EMAIL
                            </p>
                            <p className="text-sm font-bold text-navy-700 dark:text-white break-all">
                              {userDetails.contactDetails.email || "N/A"}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-1">
                              PHONE
                            </p>
                            <p className="text-sm font-bold text-navy-700 dark:text-white">
                              {userDetails.contactDetails.phone || "N/A"}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-1">
                              INSTAGRAM
                            </p>
                            <p className="text-sm font-bold text-navy-700 dark:text-white">
                              {userDetails.contactDetails.instagram || "N/A"}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-1">
                              FACEBOOK
                            </p>
                            <p className="text-sm font-bold text-navy-700 dark:text-white">
                              {userDetails.contactDetails.facebook || "N/A"}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-1">
                              TWITTER
                            </p>
                            <p className="text-sm font-bold text-navy-700 dark:text-white">
                              {userDetails.contactDetails.twitter || "N/A"}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-1">
                              YOUTUBE
                            </p>
                            <p className="text-sm font-bold text-navy-700 dark:text-white">
                              {userDetails.contactDetails.youtube || "N/A"}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Physical Stats */}
                    {userDetails.physicalStats && (
                      <div className="border-b pb-6">
                        <h3 className="text-lg font-bold text-navy-700 dark:text-white mb-4">
                          Physical Stats
                        </h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                          <div>
                            <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-1">
                              HEIGHT
                            </p>
                            <p className="text-sm font-bold text-navy-700 dark:text-white">
                              {userDetails.physicalStats.height || "N/A"}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-1">
                              WEIGHT
                            </p>
                            <p className="text-sm font-bold text-navy-700 dark:text-white">
                              {userDetails.physicalStats.weight || "N/A"}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-1">
                              CHEST
                            </p>
                            <p className="text-sm font-bold text-navy-700 dark:text-white">
                              {userDetails.physicalStats.chest || "N/A"}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-1">
                              WAIST
                            </p>
                            <p className="text-sm font-bold text-navy-700 dark:text-white">
                              {userDetails.physicalStats.waist || "N/A"}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-1">
                              HIPS
                            </p>
                            <p className="text-sm font-bold text-navy-700 dark:text-white">
                              {userDetails.physicalStats.hips || "N/A"}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-1">
                              BICEPS
                            </p>
                            <p className="text-sm font-bold text-navy-700 dark:text-white">
                              {userDetails.physicalStats.biceps || "N/A"}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-1">
                              HAIR TYPE
                            </p>
                            <p className="text-sm font-bold text-navy-700 dark:text-white">
                              {userDetails.physicalStats.hairType || "N/A"}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-1">
                              HAIR LENGTH
                            </p>
                            <p className="text-sm font-bold text-navy-700 dark:text-white">
                              {userDetails.physicalStats.hairLength || "N/A"}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Skills */}
                    {userDetails.skills && (
                      <div className="border-b pb-6">
                        <h3 className="text-lg font-bold text-navy-700 dark:text-white mb-4">
                          Skills
                        </h3>
                        <div className="space-y-4">
                          {userDetails.skills.languages && userDetails.skills.languages.length > 0 && (
                            <div>
                              <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-2">
                                LANGUAGES
                              </p>
                              <p className="text-sm font-bold text-navy-700 dark:text-white">
                                {userDetails.skills.languages.join(", ")}
                              </p>
                            </div>
                          )}
                          {userDetails.skills.expertise && userDetails.skills.expertise.length > 0 && (
                            <div>
                              <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-2">
                                EXPERTISE
                              </p>
                              <p className="text-sm font-bold text-navy-700 dark:text-white">
                                {userDetails.skills.expertise.join(", ")}
                              </p>
                            </div>
                          )}
                          {userDetails.skills.hobbies && userDetails.skills.hobbies.length > 0 && (
                            <div>
                              <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-2">
                                HOBBIES
                              </p>
                              <p className="text-sm font-bold text-navy-700 dark:text-white">
                                {userDetails.skills.hobbies.join(", ")}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Subscription & Plan */}
                    {userDetails.subscription && (
                      <div>
                        <h3 className="text-lg font-bold text-navy-700 dark:text-white mb-4">
                          Subscription
                        </h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                          <div>
                            <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-1">
                              ACTIVE PLAN
                            </p>
                            <p className="text-sm font-bold text-navy-700 dark:text-white">
                              {userDetails.subscription.activePlan || "N/A"}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-1">
                              STATUS
                            </p>
                            <p className="text-sm font-bold text-navy-700 dark:text-white">
                              {userDetails.subscription.status || "N/A"}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-1">
                              START DATE
                            </p>
                            <p className="text-sm font-bold text-navy-700 dark:text-white">
                              {userDetails.subscription.startDate
                                ? new Date(userDetails.subscription.startDate).toLocaleDateString()
                                : "N/A"}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-sm font-bold text-amber-600 dark:text-amber-400">
                      Additional user details are not available for this user at this time.
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                      Basic information from the auth system is still displayed in the table.
                    </p>
                  </div>
                )}

                <button
                  onClick={() => {
                    setIsDetailModalOpen(false);
                    setUserDetails(null);
                  }}
                  className="mt-6 inline-block bg-blue-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 transition-colors"
                >
                  Close
                </button>
              </div>
            </Card>
          </div>
        </div>
      )}
    </Card>
  );
}
