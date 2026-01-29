import React, { useState, useEffect } from "react";
import CardMenu from "components/card/CardMenu";
import Card from "components/card";
import { MdVisibility, MdDelete, MdEdit } from "react-icons/md";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";
import { fetchCastingJobs, createCastingJob, deleteCastingJob, CastingJob, Recruiter, JobRequirement } from "services/castingApi";

const columnHelper = createColumnHelper<CastingJob>();

export default function CastingJobsTable() {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [data, setData] = React.useState<CastingJob[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [selectedJob, setSelectedJob] = useState<CastingJob | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createMessage, setCreateMessage] = useState<string | null>(null);
  const [deletingJob, setDeletingJob] = useState<CastingJob | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState<string | null>(null);
  
  const [createForm, setCreateForm] = useState({
    jobTitle: "",
    jobDescription: "",
    jobCategory: "",
    jobType: "Offline",
    jobLocation: "" as string | string[],
    tags: "",
    imageUrl: "",
    expiryDate: "",
    isCollab: false,
    recruiterName: "",
    recruiterProductionHouse: "",
    recruiterUrl: "",
    gender: "Male",
    minAge: 18,
    maxAge: 60,
  });

  const userId = "61839d2a-4091-707e-fefd-87c39e406afb";

  useEffect(() => {
    const loadJobs = async () => {
      try {
        setLoading(true);
        setError(null);
        const jobs = await fetchCastingJobs();
        setData(jobs);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load jobs");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadJobs();
  }, []);

  const columns = [
    columnHelper.accessor("jobTitle", {
      id: "jobTitle",
      header: () => (
        <p className="text-sm font-bold text-gray-600 dark:text-white">JOB TITLE</p>
      ),
      cell: (info) => (
        <p className="text-sm font-bold text-navy-700 dark:text-white">
          {info.getValue()}
        </p>
      ),
    }),
    columnHelper.accessor("jobCategory", {
      id: "jobCategory",
      header: () => (
        <p className="text-sm font-bold text-gray-600 dark:text-white">CATEGORY</p>
      ),
      cell: (info) => (
        <p className="text-sm font-bold text-navy-700 dark:text-white">
          {info.getValue()}
        </p>
      ),
    }),
    columnHelper.accessor("jobType", {
      id: "jobType",
      header: () => (
        <p className="text-sm font-bold text-gray-600 dark:text-white">TYPE</p>
      ),
      cell: (info) => (
        <p className="text-sm font-bold text-navy-700 dark:text-white">
          {info.getValue()}
        </p>
      ),
    }),
    columnHelper.accessor("jobLocation", {
      id: "jobLocation",
      header: () => (
        <p className="text-sm font-bold text-gray-600 dark:text-white">LOCATION</p>
      ),
      cell: (info) => (
        <p className="text-sm font-bold text-navy-700 dark:text-white">
          {Array.isArray(info.getValue()) ? info.getValue().join(", ") : "N/A"}
        </p>
      ),
    }),
    columnHelper.accessor("verified", {
      id: "verified",
      header: () => (
        <p className="text-sm font-bold text-gray-600 dark:text-white">VERIFIED</p>
      ),
      cell: (info) => (
        <p className={`text-sm font-bold ${info.getValue() ? "text-green-600" : "text-red-600"}`}>
          {info.getValue() ? "Yes" : "No"}
        </p>
      ),
    }),
    columnHelper.display({
      id: "actions",
      header: () => (
        <p className="text-sm font-bold text-gray-600 dark:text-white">ACTIONS</p>
      ),
      cell: (info) => (
        <div className="flex gap-2">
          <button
            onClick={() => {
              setSelectedJob(info.row.original);
              setIsDetailModalOpen(true);
            }}
            className="text-blue-600 hover:text-blue-800 dark:text-blue-400"
            title="View details"
          >
            <MdVisibility size={20} />
          </button>
          <button
            onClick={() => {
              setDeletingJob(info.row.original);
              setIsDeleteDialogOpen(true);
              setDeleteMessage(null);
            }}
            className="text-red-600 hover:text-red-800 dark:text-red-400"
            title="Delete job"
          >
            <MdDelete size={20} />
          </button>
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
  });

  if (loading)
    return (
      <Card extra="w-full h-full sm:overflow-auto px-6 py-6">
        <div className="text-center py-8">
          <p className="text-sm font-bold text-gray-600 dark:text-gray-400">
            Loading casting jobs...
          </p>
        </div>
      </Card>
    );

  if (error)
    return (
      <Card extra="w-full h-full sm:overflow-auto px-6 py-6">
        <div className="text-center py-8">
          <p className="text-sm font-bold text-red-600 dark:text-red-400">{error}</p>
        </div>
      </Card>
    );

  return (
    <Card extra="w-full h-full sm:overflow-auto px-6 py-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-navy-700 dark:text-white">
          Casting Jobs
        </h2>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 transition-colors"
        >
          Create Job
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="border-b border-gray-200 dark:border-gray-700">
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    onClick={header.column.getToggleSortingHandler()}
                    className="pb-4 text-left cursor-pointer"
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="py-4">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data.length === 0 && (
        <div className="text-center py-8">
          <p className="text-sm font-bold text-gray-600 dark:text-gray-400">
            No casting jobs found. Create one to get started!
          </p>
        </div>
      )}

      {/* Job Details Modal */}
      {isDetailModalOpen && selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <Card extra="w-full max-w-2xl max-h-96 overflow-y-auto">
            <div className="p-6">
              <h2 className="text-xl font-bold text-navy-700 dark:text-white mb-6">
                {selectedJob.jobTitle}
              </h2>

              <div className="space-y-4">
                <div>
                  <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-2">
                    DESCRIPTION
                  </p>
                  <p className="text-sm text-navy-700 dark:text-white">
                    {selectedJob.jobDescription}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-2">
                      CATEGORY
                    </p>
                    <p className="text-sm text-navy-700 dark:text-white">
                      {selectedJob.jobCategory}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-2">
                      TYPE
                    </p>
                    <p className="text-sm text-navy-700 dark:text-white">
                      {selectedJob.jobType}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-2">
                    LOCATION(S)
                  </p>
                  <p className="text-sm text-navy-700 dark:text-white">
                    {Array.isArray(selectedJob.jobLocation)
                      ? selectedJob.jobLocation.join(", ")
                      : "N/A"}
                  </p>
                </div>

                <div>
                  <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-2">
                    TAGS
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selectedJob.tags?.map((tag, idx) => (
                      <span
                        key={idx}
                        className="bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200 px-2 py-1 rounded text-xs"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {selectedJob.recruiter && selectedJob.recruiter.length > 0 && (
                  <div>
                    <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-2">
                      RECRUITER
                    </p>
                    {selectedJob.recruiter.map((rec, idx) => (
                      <div key={idx} className="text-sm text-navy-700 dark:text-white">
                        <p className="font-bold">{rec.name}</p>
                        <p className="text-gray-600 dark:text-gray-400">{rec.productionHouse}</p>
                        {rec.url && (
                          <a
                            href={rec.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline"
                          >
                            {rec.url}
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {selectedJob.requirements && selectedJob.requirements.length > 0 && (
                  <div>
                    <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-2">
                      REQUIREMENTS
                    </p>
                    {selectedJob.requirements.map((req, idx) => (
                      <div key={idx} className="text-sm text-navy-700 dark:text-white">
                        <p>Gender: {req.gender}</p>
                        <p>Age: {req.minAge} - {req.maxAge}</p>
                      </div>
                    ))}
                  </div>
                )}

                <div>
                  <p className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-2">
                    EXPIRY DATE
                  </p>
                  <p className="text-sm text-navy-700 dark:text-white">
                    {new Date(selectedJob.expiryDate).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  setIsDetailModalOpen(false);
                  setSelectedJob(null);
                }}
                className="mt-6 inline-block bg-blue-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 transition-colors"
              >
                Close
              </button>
            </div>
          </Card>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {isDeleteDialogOpen && deletingJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <Card extra="w-full max-w-md mx-4">
            <div className="p-6">
              <h2 className="text-xl font-bold text-navy-700 dark:text-white mb-4">
                Delete Casting Job
              </h2>

              <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                Are you sure you want to delete the casting job{" "}
                <span className="font-bold">{deletingJob.jobTitle}</span>? This action cannot be undone.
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
                    setDeletingJob(null);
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
                      setDeleteMessage(null);

                      await deleteCastingJob(deletingJob.jobId);

                      setDeleteMessage("Job deleted successfully!");

                      // Reload jobs after 1.5 seconds
                      setTimeout(async () => {
                        try {
                          const jobs = await fetchCastingJobs();
                          setData(jobs);
                          setIsDeleteDialogOpen(false);
                          setDeletingJob(null);
                          setDeleteMessage(null);
                        } catch (err) {
                          console.error("Error reloading data:", err);
                        }
                      }, 1500);
                    } catch (err) {
                      setDeleteMessage(
                        err instanceof Error ? err.message : "Failed to delete job"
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

      {/* Create Job Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 overflow-y-auto">
          <Card extra="w-full max-w-2xl my-8">
            <div className="p-6">
              <h2 className="text-xl font-bold text-navy-700 dark:text-white mb-6">
                Create New Casting Job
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

              <div className="space-y-4 max-h-96 overflow-y-auto">
                <div>
                  <label className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-2 block">
                    Job Title <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={createForm.jobTitle}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, jobTitle: e.target.value })
                    }
                    placeholder="e.g., Lead Actor for Short Film"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-2 block">
                    Job Description <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    value={createForm.jobDescription}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, jobDescription: e.target.value })
                    }
                    placeholder="Describe the job in detail"
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-2 block">
                      Category <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={createForm.jobCategory}
                      onChange={(e) =>
                        setCreateForm({ ...createForm, jobCategory: e.target.value })
                      }
                      placeholder="e.g., Acting"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-2 block">
                      Type <span className="text-red-600">*</span>
                    </label>
                    <select
                      value={createForm.jobType}
                      onChange={(e) =>
                        setCreateForm({ ...createForm, jobType: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value="Offline">Offline</option>
                      <option value="Online">Online</option>
                      <option value="Hybrid">Hybrid</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-2 block">
                    Locations (comma-separated) <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={typeof createForm.jobLocation === 'string' ? createForm.jobLocation : ''}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, jobLocation: e.target.value })
                    }
                    placeholder="e.g., Mumbai, Delhi"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-2 block">
                    Tags (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={createForm.tags}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, tags: e.target.value })
                    }
                    placeholder="e.g., drama, short-film, lead"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-2 block">
                    Image URL
                  </label>
                  <input
                    type="url"
                    value={createForm.imageUrl}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, imageUrl: e.target.value })
                    }
                    placeholder="https://example.com/poster.jpg"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-2 block">
                    Expiry Date <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    value={createForm.expiryDate}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, expiryDate: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={createForm.isCollab}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, isCollab: e.target.checked })
                    }
                    className="w-4 h-4"
                  />
                  <label className="text-sm font-bold text-gray-600 dark:text-gray-400">
                    Is Collaboration
                  </label>
                </div>

                <div className="border-t pt-4">
                  <h3 className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-3">
                    Recruiter Information
                  </h3>

                  <div>
                    <label className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-2 block">
                      Name <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={createForm.recruiterName}
                      onChange={(e) =>
                        setCreateForm({ ...createForm, recruiterName: e.target.value })
                      }
                      placeholder="e.g., John Productions"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-2 block mt-3">
                      Production House <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={createForm.recruiterProductionHouse}
                      onChange={(e) =>
                        setCreateForm({ ...createForm, recruiterProductionHouse: e.target.value })
                      }
                      placeholder="e.g., ABC Films"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-2 block mt-3">
                      URL
                    </label>
                    <input
                      type="url"
                      value={createForm.recruiterUrl}
                      onChange={(e) =>
                        setCreateForm({ ...createForm, recruiterUrl: e.target.value })
                      }
                      placeholder="https://abc-films.com"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h3 className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-3">
                    Job Requirements
                  </h3>

                  <div>
                    <label className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-2 block">
                      Gender <span className="text-red-600">*</span>
                    </label>
                    <select
                      value={createForm.gender}
                      onChange={(e) =>
                        setCreateForm({ ...createForm, gender: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Any">Any</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-3">
                    <div>
                      <label className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-2 block">
                        Min Age
                      </label>
                      <input
                        type="number"
                        value={createForm.minAge}
                        onChange={(e) =>
                          setCreateForm({ ...createForm, minAge: parseInt(e.target.value) || 18 })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-bold text-gray-600 dark:text-gray-400 mb-2 block">
                        Max Age
                      </label>
                      <input
                        type="number"
                        value={createForm.maxAge}
                        onChange={(e) =>
                          setCreateForm({ ...createForm, maxAge: parseInt(e.target.value) || 60 })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => {
                    setIsCreateModalOpen(false);
                    setCreateForm({
                      jobTitle: "",
                      jobDescription: "",
                      jobCategory: "",
                      jobType: "Offline",
                      jobLocation: "",
                      tags: "",
                      imageUrl: "",
                      expiryDate: "",
                      isCollab: false,
                      recruiterName: "",
                      recruiterProductionHouse: "",
                      recruiterUrl: "",
                      gender: "Male",
                      minAge: 18,
                      maxAge: 60,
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
                      if (!createForm.jobTitle.trim()) {
                        setCreateMessage("Job title is required");
                        return;
                      }
                      if (!createForm.jobDescription.trim()) {
                        setCreateMessage("Job description is required");
                        return;
                      }
                      if (!createForm.jobCategory.trim()) {
                        setCreateMessage("Job category is required");
                        return;
                      }
                      if (!createForm.jobLocation || (typeof createForm.jobLocation === 'string' && !createForm.jobLocation.trim())) {
                        setCreateMessage("At least one location is required");
                        return;
                      }
                      if (!createForm.expiryDate) {
                        setCreateMessage("Expiry date is required");
                        return;
                      }
                      if (!createForm.recruiterName.trim()) {
                        setCreateMessage("Recruiter name is required");
                        return;
                      }
                      if (!createForm.recruiterProductionHouse.trim()) {
                        setCreateMessage("Production house is required");
                        return;
                      }

                      setCreating(true);
                      const jobData = {
                        userId,
                        jobTitle: createForm.jobTitle,
                        jobDescription: createForm.jobDescription,
                        jobCategory: createForm.jobCategory,
                        jobType: createForm.jobType,
                        jobLocation: typeof createForm.jobLocation === 'string' 
                          ? createForm.jobLocation.split(',').map(l => l.trim())
                          : createForm.jobLocation,
                        tags: createForm.tags
                          ? createForm.tags.split(',').map(t => t.trim())
                          : [],
                        imageUrl: createForm.imageUrl,
                        expiryDate: new Date(createForm.expiryDate).toISOString(),
                        isCollab: createForm.isCollab,
                        recruiter: [
                          {
                            name: createForm.recruiterName,
                            productionHouse: createForm.recruiterProductionHouse,
                            url: createForm.recruiterUrl,
                          },
                        ],
                        requirements: [
                          {
                            gender: createForm.gender,
                            minAge: createForm.minAge,
                            maxAge: createForm.maxAge,
                          },
                        ],
                      };

                      const result = await createCastingJob(jobData);
                      setCreateMessage("Casting job created successfully!");

                      // Reload data after 2 seconds
                      setTimeout(async () => {
                        try {
                          const jobs = await fetchCastingJobs();
                          setData(jobs);
                          setIsCreateModalOpen(false);
                          setCreateForm({
                            jobTitle: "",
                            jobDescription: "",
                            jobCategory: "",
                            jobType: "Offline",
                            jobLocation: "",
                            tags: "",
                            imageUrl: "",
                            expiryDate: "",
                            isCollab: false,
                            recruiterName: "",
                            recruiterProductionHouse: "",
                            recruiterUrl: "",
                            gender: "Male",
                            minAge: 18,
                            maxAge: 60,
                          });
                          setCreateMessage(null);
                        } catch (err) {
                          console.error("Error reloading data:", err);
                        }
                      }, 2000);
                    } catch (err) {
                      setCreateMessage(
                        err instanceof Error ? err.message : "Failed to create job"
                      );
                    } finally {
                      setCreating(false);
                    }
                  }}
                  disabled={creating}
                  className="flex-1 bg-green-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-700 dark:bg-green-500 dark:hover:bg-green-600 transition-colors disabled:opacity-50"
                >
                  {creating ? "Creating..." : "Create Job"}
                </button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </Card>
  );
}
