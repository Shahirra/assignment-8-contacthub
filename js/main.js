/* =========================================
   1. Get HTML Elements
========================================= */

var addContactBtn = document.getElementById("addContactBtn");

var totalContacts = document.getElementById("totalContacts");
var favoritesCount = document.getElementById("favoritesCount");
var emergencyCount = document.getElementById("emergencyCount");
var contactsCount = document.getElementById("contactsCount");

var searchInput = document.getElementById("searchInput");

var rowData = document.getElementById("rowData");
var favoritesList = document.getElementById("favoritesList");
var emergencyList = document.getElementById("emergencyList");

var contactForm = document.getElementById("contactForm");

var photoInput = document.getElementById("photoInput");
var photoPreview = document.querySelector(".contact-photo-preview");

var fullName = document.getElementById("fullName");
var phoneNumber = document.getElementById("phoneNumber");
var emailAddress = document.getElementById("emailAddress");
var address = document.getElementById("address");
var group = document.getElementById("group");
var notes = document.getElementById("notes");

var isFavorite = document.getElementById("isFavorite");
var isEmergency = document.getElementById("isEmergency");

var saveContactBtn = document.getElementById("saveContactBtn");
var updateContactBtn = document.getElementById("updateContactBtn");

var modalElement = document.getElementById("addContactModal");
var modalTitle = document.getElementById("addContactModalLabel");

var contactModal = new bootstrap.Modal(modalElement);

var nameError = document.getElementById("nameError");
var phoneError = document.getElementById("phoneError");
var emailError = document.getElementById("emailError");

/* =========================================
   2. Global Variables
========================================= */

var contacts = [];
var editingContactId = null;
var uploadedPhoto = "";

// Available colors for contact avatars

var avatarColors = [
  "var(--purple)",
  "var(--blue)",
  "var(--orange)",
  "var(--red)",
  "var(--pink)",
  "var(--yellow)",
  "var(--green)"
];

// Return a color that is not currently used by another contact.
// Colors repeat only when all available colors are already in use.

function getAvailableAvatarColor() {
  var usedColors = contacts.map(function (contact) {
    return contact.avatarColor;
  });

  for (var i = 0; i < avatarColors.length; i++) {
    if (!usedColors.includes(avatarColors[i])) {
      return avatarColors[i];
    }
  }

  return avatarColors[contacts.length % avatarColors.length];
}

/* =========================================
   3. Default Contacts
========================================= */

var defaultContacts = [
  {
    id: 1,
    name: "Alyssa Larsen",
    phone: "01050079305",
    email: "hevufohejy@mailinator.com",
    address: "Possimus veniam co",
    group: "other",
    notes: "",
    favorite: false,
    emergency: false,
    photo: "",
  },
  {
    id: 2,
    name: "Uta Salas",
    phone: "01050079307",
    email: "damuluvuca@mailinator.com",
    address: "Architecto omnis qui",
    group: "family",
    notes: "",
    favorite: true,
    emergency: true,
    photo: "",
  },
];

/* =========================================
   4. Local Storage
========================================= */

function saveToLocalStorage() {
  localStorage.setItem("contacts", JSON.stringify(contacts));
}

function loadFromLocalStorage() {
  var savedContacts = localStorage.getItem("contacts");

  if (savedContacts === null) {
    contacts = defaultContacts;
  } else {
    contacts = JSON.parse(savedContacts);
  }

  // Give existing contacts a saved avatar color if they do not have one.
  // The color is stored in Local Storage, so it stays the same after refresh.

  var colorsUpdated = false;

  for (var i = 0; i < contacts.length; i++) {
    if (!avatarColors.includes(contacts[i].avatarColor)) {
      var usedColors = contacts.slice(0, i).map(function (contact) {
        return contact.avatarColor;
      });

      var selectedColor = "";

      for (var j = 0; j < avatarColors.length; j++) {
        if (!usedColors.includes(avatarColors[j])) {
          selectedColor = avatarColors[j];
          break;
        }
      }

      if (selectedColor === "") {
        selectedColor = avatarColors[i % avatarColors.length];
      }

      contacts[i].avatarColor = selectedColor;

      colorsUpdated = true;
    }
  }

  if (savedContacts === null || colorsUpdated) {
    saveToLocalStorage();
  }
}

/* =========================================
   5. Helper Functions
========================================= */

function escapeHTML(value) {
  return String(value || "").replace(/[&<>"']/g, function (character) {
    var characters = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };

    return characters[character];
  });
}

function getInitials(name) {
  var words = name.trim().split(/\s+/);

  var initials = "";

  for (var i = 0; i < words.length; i++) {
    if (words[i] !== "") {
      initials += words[i][0];
    }
  }

  return initials.substring(0, 2).toUpperCase();
}

function getGroupName(groupValue) {
  if (groupValue === "family") return "Family";
  if (groupValue === "friends") return "Friends";
  if (groupValue === "work") return "Work";
  if (groupValue === "school") return "School";

  return "Other";
}

function findContact(id) {
  return contacts.find(function (contact) {
    return contact.id === Number(id);
  });
}

/* =========================================
   6. Validation Helpers
========================================= */

function showFieldError(input, errorElement, message) {
  input.classList.add("input-error");

  input.classList.remove("input-success");

  errorElement.textContent = message;
}

function clearFieldError(input, errorElement) {
  input.classList.remove("input-error");

  input.classList.remove("input-success");

  errorElement.textContent = "";
}

function showFieldSuccess(input, errorElement) {
  input.classList.remove("input-error");

  input.classList.add("input-success");

  errorElement.textContent = "";
}

/* =========================================
   7. Validate Name
========================================= */

function validateName() {
  var value = fullName.value.trim();

  var nameRegex = /^[A-Za-z\u0600-\u06FF ]{2,50}$/;

  if (!nameRegex.test(value)) {
    showFieldError(
      fullName,
      nameError,
      "Name should contain only letters and spaces (2-50 characters)",
    );

    return false;
  }

  showFieldSuccess(fullName, nameError);

  return true;
}

/* =========================================
   8. Validate Phone
========================================= */

function validatePhone() {
  var value = phoneNumber.value.trim();

  var phoneRegex = /^(010|011|012|015)[0-9]{8}$/;

  if (!phoneRegex.test(value)) {
    showFieldError(
      phoneNumber,
      phoneError,
      "Please enter a valid Egyptian phone number",
    );

    return false;
  }

  clearFieldError(phoneNumber, phoneError);

  return true;
}

/* =========================================
   9. Validate Email
========================================= */

function validateEmail() {
  var value = emailAddress.value.trim();

  if (value === "") {
    clearFieldError(emailAddress, emailError);

    return true;
  }

  var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(value)) {
    showFieldError(
      emailAddress,
      emailError,
      "Please enter a valid email address",
    );

    return false;
  }

  showFieldSuccess(emailAddress, emailError);

  return true;
}

/* =========================================
   10. Check Duplicate Phone
========================================= */

function checkDuplicatePhone() {
  var phoneValue = phoneNumber.value.trim();

  var duplicateContact = contacts.find(function (contact) {
    return contact.phone === phoneValue && contact.id !== editingContactId;
  });

  if (duplicateContact) {
    Swal.fire({
      icon: "warning",
      title: "Phone Already Exists",
      text: "This phone number already belongs to " + duplicateContact.name,
    });

    phoneNumber.focus();

    return false;
  }

  return true;
}

/* =========================================
   11. Validate Form
========================================= */

function validateForm() {
  var validName = validateName();

  var validPhone = validatePhone();

  var validEmail = validateEmail();

  if (!validName) {
    fullName.focus();

    return false;
  }

  if (!validPhone) {
    phoneNumber.focus();

    return false;
  }

  if (!validEmail) {
    emailAddress.focus();

    return false;
  }

  if (!checkDuplicatePhone()) {
    return false;
  }

  return true;
}

/* =========================================
   12. Reset Validation
========================================= */

function resetValidation() {
  clearFieldError(fullName, nameError);

  clearFieldError(phoneNumber, phoneError);

  clearFieldError(emailAddress, emailError);
}

/* =========================================
   13. Reset Form
========================================= */

function resetForm() {
  contactForm.reset();

  uploadedPhoto = "";

  editingContactId = null;

  photoPreview.innerHTML = '<i class="fas fa-user"></i>';

  resetValidation();

  saveContactBtn.classList.remove("d-none");

  updateContactBtn.classList.add("d-none");

  modalTitle.innerHTML = "Add New Contact";
}

/* =========================================
   14. Render Contact Card
========================================= */

function renderContactCard(contact) {
  var avatarContent = "";

  if (contact.photo) {
    avatarContent = `
            <img
                src="${escapeHTML(contact.photo)}"
                alt="${escapeHTML(contact.name)}"
            >
        `;
  } else {
    avatarContent = escapeHTML(getInitials(contact.name));
  }

  // Add a class depending on whether the contact has a photo

  var photoClass = contact.photo ? "has-photo" : "no-photo";

  // Apply the saved color only when the contact does not have a photo.

  var avatarStyle = contact.photo
    ? ""
    : 'style="background-color: ' + (contact.avatarColor || "var(--blue)") + ';"';

  var favoriteClass = contact.favorite ? "favorite active" : "favorite";

  var favoriteIcon = contact.favorite ? "fas fa-star" : "far fa-star";

  var emergencyClass = contact.emergency ? "emergency active" : "emergency";

  var emergencyIcon = contact.emergency ? "fas fa-heart" : "far fa-heart";

  var emergencyTag = "";

  if (contact.emergency) {
    emergencyTag = `
            <span class="tag emergency">
                <i class="fas fa-heartbeat"></i> Emergency
            </span>
        `;
  }

  return `
        <div class="col-md-6">

            <div class="contact-card">

                <div class="contact-header">

                    <div class="contact-avatar ${photoClass}
                        ${contact.favorite ? "favorite" : ""}
                        ${contact.emergency ? "emergency" : ""}"
                        ${avatarStyle}>

                        ${avatarContent}

                    </div>

                    <div class="contact-info">
                        <h4>${escapeHTML(contact.name)}</h4>
                    </div>

                </div>

                <div class="contact-details">

                    <div class="contact-detail phone">
                        <i class="fas fa-phone"></i>

                        <span>${escapeHTML(contact.phone)}</span>
                    </div>

                    <div class="contact-detail email">
                        <i class="fas fa-envelope"></i>

                        <span>${escapeHTML(contact.email || "No email")}</span>
                    </div>

                    <div class="contact-detail address">
                        <i class="fas fa-map-marker-alt"></i>

                        <span>${escapeHTML(contact.address || "No address")}</span>
                    </div>

                </div>

                <div class="contact-tags">

                    <span class="tag ${escapeHTML(contact.group || "other")}">
                        ${getGroupName(contact.group)}
                    </span>

                    ${emergencyTag}

                </div>

                <div class="contact-actions">

                    <a
                        class="contact-action call"
                        title="Call"
                        href="tel:${escapeHTML(contact.phone)}"
                    >
                        <i class="fas fa-phone"></i>
                    </a>

                    <a
                        class="contact-action email"
                        title="Email"
                        href="mailto:${escapeHTML(contact.email || "")}"
                    >
                        <i class="fas fa-envelope"></i>
                    </a>

                    <button
                        class="contact-action ${favoriteClass}"
                        title="Favorite"
                        data-action="favorite"
                        data-id="${contact.id}"
                    >
                        <i class="${favoriteIcon}"></i>
                    </button>

                    <button
                        class="contact-action ${emergencyClass}"
                        title="Emergency"
                        data-action="emergency"
                        data-id="${contact.id}"
                    >
                        <i class="${emergencyIcon}"></i>
                    </button>

                    <button
                        class="contact-action"
                        title="Edit"
                        data-action="edit"
                        data-id="${contact.id}"
                    >
                        <i class="fas fa-edit"></i>
                    </button>

                    <button
                        class="contact-action delete"
                        title="Delete"
                        data-action="delete"
                        data-id="${contact.id}"
                    >
                        <i class="fas fa-trash"></i>
                    </button>

                </div>

            </div>

        </div>
    `;
}

/* =========================================
   15. Render Sidebar Contact
========================================= */

function renderSidebarContact(contact, type) {
  var avatarContent = "";

  if (contact.photo) {
    avatarContent = `
            <img
                src="${escapeHTML(contact.photo)}"
                alt="${escapeHTML(contact.name)}"
            >
        `;
  } else {
    avatarContent = escapeHTML(getInitials(contact.name));
  }

  var callClass = type === "favorites" ? "favorites-call" : "emergency-call";

  var photoClass = contact.photo ? "has-photo" : "no-photo";

  var avatarStyle = contact.photo
    ? ""
    : 'style="background-color: ' + (contact.avatarColor || "var(--blue)") + ';"';

  return `
        <div class="sidebar-contact-card">

            <div class="sidebar-contact-avatar ${photoClass}" ${avatarStyle}>
                ${avatarContent}
            </div>

            <div class="sidebar-contact-info">

                <h5>${escapeHTML(contact.name)}</h5>

                <p>${escapeHTML(contact.phone)}</p>

            </div>

            <a
                href="tel:${escapeHTML(contact.phone)}"
                class="sidebar-call-btn ${callClass}"
            >
                <i class="fas fa-phone"></i>
            </a>

        </div>
    `;
}

/* =========================================
   16. Render Favorites
========================================= */

function renderFavorites() {
  var favoriteContacts = contacts.filter(function (contact) {
    return contact.favorite === true;
  });

  if (favoriteContacts.length === 0) {
    favoritesList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-star"></i>
                <p>No favorite contacts yet</p>
            </div>
        `;

    return;
  }

  var favoritesHTML = "";

  for (var i = 0; i < favoriteContacts.length; i++) {
    favoritesHTML += renderSidebarContact(favoriteContacts[i], "favorites");
  }

  favoritesList.innerHTML = favoritesHTML;
}

/* =========================================
   17. Render Emergency
========================================= */

function renderEmergency() {
  var emergencyContacts = contacts.filter(function (contact) {
    return contact.emergency === true;
  });

  if (emergencyContacts.length === 0) {
    emergencyList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-heartbeat"></i>
                <p>No emergency contacts yet</p>
            </div>
        `;

    return;
  }

  var emergencyHTML = "";

  for (var i = 0; i < emergencyContacts.length; i++) {
    emergencyHTML += renderSidebarContact(emergencyContacts[i], "emergency");
  }

  emergencyList.innerHTML = emergencyHTML;
}

/* =========================================
   18. Update Counters
========================================= */

function updateCounters() {
  var favoriteContacts = contacts.filter(function (contact) {
    return contact.favorite === true;
  });

  var emergencyContacts = contacts.filter(function (contact) {
    return contact.emergency === true;
  });

  totalContacts.innerHTML = contacts.length;

  favoritesCount.innerHTML = favoriteContacts.length;

  emergencyCount.innerHTML = emergencyContacts.length;

  contactsCount.innerHTML = contacts.length;
}

/* =========================================
   19. Render All Contacts
========================================= */

function renderContacts(list) {
  var displayedContacts = list || contacts;

  if (displayedContacts.length === 0) {
    rowData.innerHTML = `
            <div class="col-12">
                <div class="empty-state">
                    <i class="fas fa-address-book"></i>
                    <p>No contacts found</p>
                </div>
            </div>
        `;
  } else {
    var contactsHTML = "";

    for (var i = 0; i < displayedContacts.length; i++) {
      contactsHTML += renderContactCard(displayedContacts[i]);
    }

    rowData.innerHTML = contactsHTML;
  }

  renderFavorites();

  renderEmergency();

  updateCounters();
}

/* =========================================
   20. Add Contact
========================================= */

function addContact() {
  if (!validateForm()) {
    return;
  }

  var newContact = {
    id: Date.now(),

    name: fullName.value.trim(),

    phone: phoneNumber.value.trim(),

    email: emailAddress.value.trim(),

    address: address.value.trim(),

    group: group.value || "other",

    notes: notes.value.trim(),

    favorite: isFavorite.checked,

    emergency: isEmergency.checked,

    photo: uploadedPhoto,

    avatarColor: getAvailableAvatarColor(),
  };

  contacts.push(newContact);

  saveToLocalStorage();

  renderContacts();

  contactModal.hide();

  resetForm();

  Swal.fire({
    icon: "success",
    title: "Contact Added!",
    text: "Your contact has been added successfully.",
    timer: 1800,
    showConfirmButton: false,
  });
}

/* =========================================
   21. Edit Contact
========================================= */

function editContact(id) {
  var contact = findContact(id);

  if (!contact) {
    return;
  }

  resetForm();

  editingContactId = contact.id;

  fullName.value = contact.name;

  phoneNumber.value = contact.phone;

  emailAddress.value = contact.email || "";

  address.value = contact.address || "";

  group.value = contact.group || "";

  notes.value = contact.notes || "";

  isFavorite.checked = contact.favorite;

  isEmergency.checked = contact.emergency;

  uploadedPhoto = contact.photo || "";

  if (contact.photo) {
    photoPreview.innerHTML = `
            <img
                src="${escapeHTML(contact.photo)}"
                alt="${escapeHTML(contact.name)}"
            >
        `;
  }

  saveContactBtn.classList.add("d-none");

  updateContactBtn.classList.remove("d-none");

  modalTitle.innerHTML = "Edit Contact";

  contactModal.show();
}

/* =========================================
   22. Update Contact
========================================= */

function updateContact() {
  if (!validateForm()) {
    return;
  }

  var contact = findContact(editingContactId);

  if (!contact) {
    return;
  }

  contact.name = fullName.value.trim();

  contact.phone = phoneNumber.value.trim();

  contact.email = emailAddress.value.trim();

  contact.address = address.value.trim();

  contact.group = group.value || "other";

  contact.notes = notes.value.trim();

  contact.favorite = isFavorite.checked;

  contact.emergency = isEmergency.checked;

  contact.photo = uploadedPhoto;

  saveToLocalStorage();

  renderContacts();

  contactModal.hide();

  resetForm();

  Swal.fire({
    icon: "success",
    title: "Contact Updated!",
    text: "Your contact has been updated successfully.",
    timer: 1800,
    showConfirmButton: false,
  });
}

/* =========================================
   23. Delete Contact
========================================= */

function deleteContact(id) {
  var contact = findContact(id);

  if (!contact) {
    return;
  }

  Swal.fire({
    title: "Are you sure?",

    text: "You won't be able to recover this contact!",

    icon: "warning",

    showCancelButton: true,

    confirmButtonColor: "#d33",

    cancelButtonColor: "#3085d6",

    confirmButtonText: "Yes, delete it!",

    cancelButtonText: "Cancel",
  }).then(function (result) {
    if (result.isConfirmed) {
      contacts = contacts.filter(function (item) {
        return item.id !== Number(id);
      });

      saveToLocalStorage();

      renderContacts();

      Swal.fire({
        icon: "success",
        title: "Deleted!",
        text: "Contact has been deleted.",
        timer: 1800,
        showConfirmButton: false,
      });
    }
  });
}

/* =========================================
   24. Toggle Favorite
========================================= */

function toggleFavorite(id) {
  var contact = findContact(id);

  if (!contact) {
    return;
  }

  contact.favorite = !contact.favorite;

  saveToLocalStorage();

  renderContacts();
}

/* =========================================
   25. Toggle Emergency
========================================= */

function toggleEmergency(id) {
  var contact = findContact(id);

  if (!contact) {
    return;
  }

  contact.emergency = !contact.emergency;

  saveToLocalStorage();

  renderContacts();
}

/* =========================================
   26. Search Contacts
========================================= */

function searchContacts() {
  var searchValue = searchInput.value.toLowerCase().trim();

  var filteredContacts = contacts.filter(function (contact) {
    return (
      contact.name.toLowerCase().includes(searchValue) ||
      contact.phone.toLowerCase().includes(searchValue) ||
      (contact.email || "").toLowerCase().includes(searchValue)
    );
  });

  renderContacts(filteredContacts);
}

/* =========================================
   27. Preview Contact Photo
========================================= */

function previewPhoto() {
  var file = photoInput.files[0];

  if (!file) {
    return;
  }

  if (!file.type.startsWith("image/")) {
    Swal.fire({
      icon: "error",
      title: "Invalid File",
      text: "Please select an image file.",
    });

    photoInput.value = "";

    return;
  }

  var reader = new FileReader();

  reader.onload = function (e) {
    uploadedPhoto = e.target.result;

    photoPreview.innerHTML = `
            <img src="${uploadedPhoto}" alt="Contact Photo">
        `;
  };

  reader.readAsDataURL(file);
}

/* =========================================
   28. Live Validation
========================================= */

fullName.addEventListener("input", function () {
  validateName();
});

phoneNumber.addEventListener("input", function () {
  validatePhone();

  // Remove the duplicate message while the user is changing the number

  phoneError.textContent =
    phoneError.textContent === "This phone number already exists"
      ? ""
      : phoneError.textContent;
});

emailAddress.addEventListener("input", function () {
  validateEmail();
});

/* =========================================
   29. Add Event Listeners
========================================= */

// Open Add Contact Modal

addContactBtn.addEventListener("click", function () {
  resetForm();
});

// Save Contact

saveContactBtn.addEventListener("click", function () {
  addContact();
});

// Update Contact

updateContactBtn.addEventListener("click", function () {
  updateContact();
});

// Search

searchInput.addEventListener("input", function () {
  searchContacts();
});

// Photo

photoInput.addEventListener("change", function () {
  previewPhoto();
});

// Reset when modal is closed

modalElement.addEventListener("hidden.bs.modal", function () {
  resetForm();
});

// Contact Card Buttons - Event Delegation

rowData.addEventListener("click", function (e) {
  var button = e.target.closest("[data-action]");

  if (!button) {
    return;
  }

  var action = button.getAttribute("data-action");

  var id = button.getAttribute("data-id");

  if (action === "edit") {
    editContact(id);
  } else if (action === "delete") {
    deleteContact(id);
  } else if (action === "favorite") {
    toggleFavorite(id);
  } else if (action === "emergency") {
    toggleEmergency(id);
  }
});

/* =========================================
   30. Initialize Application
========================================= */

function init() {
  loadFromLocalStorage();

  renderContacts();
}

init();