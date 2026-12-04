import { useEffect, useState } from "react";
import axios from "axios";
import "./ContactData.css";

const CONTACT_API = `${import.meta.env.VITE_API_URL}/api/contact`;

const formatDate = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "—";

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsedDate);
};

const errorMessage = (error, fallback) =>
  error.response?.data?.message || error.message || fallback;

const ContactData = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const [editingContact, setEditingContact] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");

  useEffect(() => {
    let active = true;

    const loadContacts = async () => {
      try {
        const response = await axios.get(`${CONTACT_API}/contactList`);
        if (!Array.isArray(response.data.data)) {
          throw new Error("The server returned an invalid contact list.");
        }
        if (active) setContacts(response.data.data);
      } catch (error) {
        console.error("Error fetching contact list:", error);
        if (active) {
          setLoadError(errorMessage(error, "Unable to load contact messages."));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadContacts();
    return () => {
      active = false;
    };
  }, []);

  const handleUpdate = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const update = {
      name: formData.get("name").trim(),
      email: formData.get("email").trim(),
      phone: formData.get("phone").trim() || "Not provided",
      message: formData.get("message").trim(),
    };

    setSaving(true);
    setActionError("");
    setNotice("");

    try {
      const response = await axios.put(
        `${CONTACT_API}/${editingContact._id}`,
        update,
      );
      setContacts((currentContacts) =>
        currentContacts.map((contact) =>
          contact._id === editingContact._id ? response.data.data : contact,
        ),
      );
      setEditingContact(null);
      setNotice("Contact updated successfully.");
    } catch (error) {
      console.error("Error updating contact:", error);
      setActionError(errorMessage(error, "Unable to update this contact."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (contact) => {
    if (!window.confirm(`Delete the contact from ${contact.name}?`)) return;

    setDeletingId(contact._id);
    setActionError("");
    setNotice("");

    try {
      await axios.delete(`${CONTACT_API}/${contact._id}`);
      setContacts((currentContacts) =>
        currentContacts.filter((item) => item._id !== contact._id),
      );
      setNotice("Contact deleted successfully.");
    } catch (error) {
      console.error("Error deleting contact:", error);
      setActionError(errorMessage(error, "Unable to delete this contact."));
    } finally {
      setDeletingId("");
    }
  };

  return (
    <div className="contact-data">
      <header className="contact-data-heading">
        <div>
          <h2>Contact Management</h2>
          <p className="contact-data-intro">
            View, manage, and organize all your customer information in one convenient place
          </p>
        </div>
      </header>

      {actionError && (
        <p className="contact-data-alert" role="alert">
          {actionError}
        </p>
      )}
      {notice && (
        <p className="contact-data-notice" role="status">
          {notice}
        </p>
      )}

      <section
        className="contact-data-panel"
        aria-labelledby="contact-data-title"
      >
        {loading ? (
          <p className="contact-data-state" role="status">
            Loading messages…
          </p>
        ) : loadError ? (
          <p className="contact-data-state contact-data-error" role="alert">
            {loadError}
          </p>
        ) : contacts.length === 0 ? (
          <p className="contact-data-state">
            No messages yet. New contact requests will appear here.
          </p>
        ) : (
          <div className="contact-data-table-wrap">
            <table className="contact-data-table">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Email &amp; phone</th>
                  <th scope="col">Message / received</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {contacts.map((contact) => (
                  <tr key={contact._id}>
                    <td className="contact-data-name">{contact.name}</td>
                    <td>
                      <div className="contact-data-contact-details">
                        <a href={`mailto:${contact.email}`}>
                          {contact.email}
                        </a>
                        <span>{contact.phone || "Not provided"}</span>
                      </div>
                    </td>
                    <td>
                      <div className="contact-data-message-cell">
                        <p className="contact-data-message">
                          {contact.message}
                        </p>
                        <time
                          className="contact-data-date"
                          dateTime={contact.createdAt || undefined}
                        >
                          {formatDate(contact.createdAt)}
                        </time>
                      </div>
                    </td>
                    <td>
                      <div className="contact-data-actions">
                        <button
                          className="contact-data-action contact-data-edit"
                          type="button"
                          onClick={() => {
                            setActionError("");
                            setEditingContact(contact);
                          }}
                          disabled={Boolean(deletingId)}
                        >
                          Edit
                        </button>
                        <button
                          className="contact-data-action contact-data-delete"
                          type="button"
                          onClick={() => handleDelete(contact)}
                          disabled={deletingId === contact._id || saving}
                        >
                          {deletingId === contact._id ? "Deleting…" : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {editingContact && (
        <div
          className="contact-data-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setEditingContact(null);
              setActionError("");
            }
          }}
        >
          <section
            className="contact-data-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-contact-title"
          >
            <div className="contact-data-dialog-heading">
              <div>
                <p className="contact-data-kicker">CONTACT DETAILS</p>
                <h3 id="edit-contact-title">Edit message</h3>
              </div>
              <button
                className="contact-data-close"
                type="button"
                aria-label="Close edit form"
                onClick={() => {
                  setEditingContact(null);
                  setActionError("");
                }}
                disabled={saving}
              >
                ×
              </button>
            </div>

            {actionError && (
              <p className="contact-data-alert" role="alert">
                {actionError}
              </p>
            )}

            <form className="contact-data-form" onSubmit={handleUpdate}>
              <label>
                Name
                <input
                  name="name"
                  type="text"
                  defaultValue={editingContact.name}
                  required
                />
              </label>
              <label>
                Email
                <input
                  name="email"
                  type="email"
                  defaultValue={editingContact.email}
                  required
                />
              </label>
              <label>
                Phone
                <input
                  name="phone"
                  type="tel"
                  defaultValue={
                    editingContact.phone === "Not provided"
                      ? ""
                      : editingContact.phone
                  }
                />
              </label>
              <label>
                Message
                <textarea
                  name="message"
                  rows="5"
                  defaultValue={editingContact.message}
                  required
                />
              </label>
              <div className="contact-data-dialog-actions">
                <button
                  className="contact-data-cancel"
                  type="button"
                  onClick={() => {
                    setEditingContact(null);
                    setActionError("");
                  }}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  className="contact-data-save"
                  type="submit"
                  disabled={saving}
                >
                  {saving ? "Saving…" : "Save changes"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
};

export default ContactData;
