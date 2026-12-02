
import { useEffect, useState } from "react";
import {
  GraduationCap,
  UserPlus,
  Pencil,
  Trash2,
  RefreshCw,
  X,
  Users,
  LogOut,
} from "lucide-react";

const API_URL = "http://localhost:5000/api/students";

const emptyForm = {
  name: "",
  email: "",
  course: "",
};

function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Logout
  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  }

  // Get JWT token
  function getAuthHeaders(includeContentType = false) {
    const token = localStorage.getItem("token");

    return {
      ...(includeContentType && {
        "Content-Type": "application/json",
      }),
      Authorization: `Bearer ${token}`,
    };
  }

  // Get all students
  async function loadStudents() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API_URL, {
        headers: getAuthHeaders(),
      });

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/login";
        return;
      }

      if (!response.ok) {
        throw new Error("Could not load students.");
      }

      setStudents(await response.json());
    } catch (err) {
      setError(
        err.message ||
          "Unable to connect to the API. Make sure the .NET backend is running."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStudents();
  }, []);

  // Handle form input changes
  function handleChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  }

  // Reset form
  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
    setMessage("");
  }

  // Edit student
  function startEdit(student) {
    setForm({
      name: student.name,
      email: student.email,
      course: student.course,
    });

    setEditingId(student.id);
    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // Add or update student
  async function handleSubmit(event) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    const isEditing = editingId !== null;
    const url = isEditing
      ? `${API_URL}/${editingId}`
      : API_URL;

    try {
      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify(
          isEditing
            ? { id: editingId, ...form }
            : form
        ),
      });

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/login";
        return;
      }

      if (response.status === 403) {
        throw new Error(
          "You don't have permission to perform this action. Admin access is required."
        );
      }

      if (!response.ok) {
        const details = await response.text();
        throw new Error(details || "Unable to save student.");
      }

      resetForm();

      setMessage(
        isEditing
          ? "Student updated successfully."
          : "Student added successfully."
      );

      await loadStudents();
    } catch (err) {
      setError(
        err.message || "Something went wrong while saving."
      );
    } finally {
      setSaving(false);
    }
  }

  // Delete student
  async function deleteStudent(student) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${student.name}?`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/${student.id}`,
        {
          method: "DELETE",
          headers: getAuthHeaders(),
        }
      );

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/login";
        return;
      }

      if (response.status === 403) {
        throw new Error(
          "You don't have permission to delete students. Admin access is required."
        );
      }

      if (!response.ok) {
        throw new Error("Unable to delete student.");
      }

      setStudents((current) =>
        current.filter(
          (item) => item.id !== student.id
        )
      );

      setMessage("Student deleted successfully.");

      if (editingId === student.id) {
        resetForm();
      }
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <a href="#" className="flex items-center gap-3">
            <span className="rounded-xl bg-indigo-100 p-2 text-indigo-600">
              <GraduationCap size={25} />
            </span>

            <span className="text-xl font-bold text-slate-800">
              Student<span className="text-indigo-600">Hub</span>
            </span>
          </a>

          <div className="flex items-center gap-4">
            <span className="hidden text-xs font-semibold tracking-widest text-slate-500 sm:block">
              STUDENT MANAGEMENT SYSTEM
            </span>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100"
            >
              <LogOut size={17} />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-10">
        {/* Page heading */}
        <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-xs font-bold tracking-widest text-indigo-600">
              OVERVIEW
            </p>

            <h1 className="text-3xl font-bold text-slate-800">
              Student Management
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage your students, courses, and records in one place.
            </p>
          </div>

          <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="text-indigo-600">
              <Users size={25} />
            </div>

            <div>
              <strong className="block text-2xl text-slate-800">
                {students.length}
              </strong>

              <span className="text-xs text-slate-500">
                Total students
              </span>
            </div>
          </div>
        </section>

        {/* Messages */}
        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        {/* Dashboard content */}
        <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[350px_1fr]">
          {/* Student form */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-7 flex items-center gap-3">
              <div className="rounded-lg bg-indigo-100 p-3 text-indigo-600">
                {editingId !== null ? (
                  <Pencil size={20} />
                ) : (
                  <UserPlus size={20} />
                )}
              </div>

              <div>
                <h2 className="font-bold text-slate-800">
                  {editingId !== null ? "Edit student" : "Add a student"}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Enter student information.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="name" className="mb-2 block text-sm font-semibold text-slate-700">
                  Full name
                </label>

                <input
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter full name"
                  maxLength={100}
                  required
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-semibold text-slate-700">
                  Email address
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="student@example.com"
                  maxLength={150}
                  required
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label htmlFor="course" className="mb-2 block text-sm font-semibold text-slate-700">
                  Course
                </label>

                <input
                  id="course"
                  name="course"
                  value={form.course}
                  onChange={handleChange}
                  placeholder="Enter course"
                  maxLength={100}
                  required
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <RefreshCw className="animate-spin" size={18} />
                ) : editingId !== null ? (
                  <Pencil size={18} />
                ) : (
                  <UserPlus size={18} />
                )}

                {saving
                  ? "Saving..."
                  : editingId !== null
                    ? "Update student"
                    : "Add student"}
              </button>

              {editingId !== null && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-200"
                >
                  <X size={18} />
                  Cancel editing
                </button>
              )}
            </form>
          </div>

          {/* Student list */}
          <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  All students
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Your registered student records
                </p>
              </div>

              <button
                onClick={loadStudents}
                title="Refresh students"
                className="rounded-lg border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-100"
              >
                <RefreshCw size={18} />
              </button>
            </div>

            {loading ? (
              <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-slate-500">
                <RefreshCw className="animate-spin text-indigo-600" size={25} />
                <p className="text-sm">Loading students...</p>
              </div>
            ) : students.length === 0 ? (
              <div className="flex min-h-64 flex-col items-center justify-center text-center">
                <div className="rounded-full bg-indigo-50 p-5 text-indigo-500">
                  <GraduationCap size={30} />
                </div>

                <h3 className="mt-4 font-semibold text-slate-800">
                  No students yet
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Add your first student using the form.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-4 py-4">Student</th>
                      <th className="px-4 py-4">Course</th>
                      <th className="px-4 py-4">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {students.map((student) => (
                      <tr key={student.id} className="transition hover:bg-slate-50">
                        <td className="px-4 py-4">
                          <div className="flex min-w-48 items-center gap-3">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                              {student.name.charAt(0).toUpperCase()}
                            </span>

                            <div>
                              <strong className="block text-sm text-slate-800">
                                {student.name}
                              </strong>

                              <span className="mt-1 block text-xs text-slate-500">
                                {student.email}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <span className="whitespace-nowrap rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
                            {student.course}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => startEdit(student)}
                              title="Edit student"
                              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              onClick={() => deleteStudent(student)}
                              title="Delete student"
                              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        <footer className="mt-10 text-center text-xs text-slate-400">
          Built with React, ASP.NET Core Web API, and SQL Server
        </footer>
      </main>
    </div>
  );
}

export default App;
