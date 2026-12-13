"use strict";

// 1. Select HTML elements
const $ = (selector) => document.querySelector(selector);

const courseSearch = $("#courseSearch");
const headerSearch = $("#headerSearch");
const headerInput = $("#headerSearchInput");
const cards = document.querySelectorAll(".course-card");
const filters = document.querySelectorAll(".filter-btn");
const courseDetail = $("#courseDetail");
const enrollBtn = $("#enrollBtn");
const enrollMessage = $("#enrollMessage");
const myCourses = $("#myCourses");
const enrolledList = $("#enrolledCourseList");
const contactForm = $("#contactForm");
const feedback = $("#formFeedback");
const menuToggle = $(".menu-toggle");
const mainNav = $(".main-nav");

// 2. Course information
const courses = [
  {
    id: "web-development",
    title: "Web Development",
    description: "Learn HTML, CSS and JavaScript.",
    duration: "8 weeks",
    level: "Beginner",
    price: "1500 EGP",
    instructor: "Learnify Instructor Team",
    modules: ["HTML", "CSS", "JavaScript", "DOM", "Events", "Final Project"]
  },
  {
    id: "ui-ux-design",
    title: "UI/UX Design",
    description: "Learn interface design and user experience.",
    duration: "6 weeks",
    level: "Beginner",
    price: "2000 EGP",
    instructor: "Learnify Instructor Team",
    modules: ["UX Basics", "User Research", "Wireframes", "Visual Design", "Usability"]
  },
  {
    id: "business-analytics",
    title: "Business Analytics",
    description: "Learn how to analyze data and make decisions.",
    duration: "10 weeks",
    level: "Intermediate",
    price: "3000 EGP",
    instructor: "Learnify Instructor Team",
    modules: ["Analytics Basics", "Data Types", "Data Cleaning", "Statistics", "Charts"]
  }
];

// 3. Variables and saved data
let activeCategory = "All";
let activeCourse = null;

function loadData(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}

function saveData(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

let enrolled = loadData("learnify_enrollments");

// 4. Search courses
function searchCourses(value = courseSearch.value) {
  let count = 0;
  const keyword = value.trim().toLowerCase();

  cards.forEach(card => {
    const text = card.textContent.toLowerCase() + card.dataset.name;
    const matchText = text.includes(keyword);
    const matchCategory =
      activeCategory === "All" ||
      card.dataset.category === activeCategory;

    card.hidden = !(matchText && matchCategory);

    if (!card.hidden) count++;
  });

  $("#emptyState").hidden = count > 0;
}

function syncSearch(input) {
  courseSearch.value = input.value;
  headerInput.value = input.value;
  searchCourses(input.value);
}

courseSearch.addEventListener("input", () => syncSearch(courseSearch));
headerInput.addEventListener("input", () => syncSearch(headerInput));

headerSearch.addEventListener("submit", event => {
  event.preventDefault();
  syncSearch(headerInput);
  $("#courses").scrollIntoView({ behavior: "smooth" });
});

// 5. Filter courses
filters.forEach(button => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.filter;

    filters.forEach(item => {
      const selected = item === button;
      item.classList.toggle("selected", selected);
      item.setAttribute("aria-pressed", selected);
    });

    searchCourses();
  });
});

// 6. Show course details
function showDetails(id) {
  const course = courses.find(item => item.id === id);
  if (!course) return;

  activeCourse = course;

  $("#detailTitle").textContent = course.title;
  $("#detailDescription").textContent = course.description;
  $("#detailDuration").textContent = course.duration;
  $("#detailLevel").textContent = course.level;
  $("#detailPrice").textContent = course.price;
  $("#detailInstructor").textContent = course.instructor;

  const modules = $("#detailModules");
  modules.replaceChildren();

  course.modules.forEach(name => {
    const li = document.createElement("li");
    li.textContent = name;
    modules.appendChild(li);
  });

  const alreadyEnrolled = enrolled.includes(id);
  enrollBtn.disabled = alreadyEnrolled;
  enrollBtn.textContent = alreadyEnrolled ? "Already Enrolled" : "Enroll Now";

  enrollMessage.textContent = alreadyEnrolled
    ? "This course is already in My Learning."
    : "";

  courseDetail.hidden = false;
  courseDetail.scrollIntoView({ behavior: "smooth" });
}

$("#courseGrid").addEventListener("click", event => {
  const button = event.target.closest(".details-btn");
  if (button) showDetails(button.dataset.courseId);
});

function closeDetails() {
  courseDetail.hidden = true;
  activeCourse = null;
}

$("#closeDetail").addEventListener("click", closeDetails);

// 7. Enrollment
function renderMyCourses() {
  enrolledList.replaceChildren();

  const list = courses.filter(course => enrolled.includes(course.id));
  myCourses.hidden = list.length === 0;

  list.forEach(course => {
    const li = document.createElement("li");
    li.textContent = course.title;

    const category = document.createElement("small");
    category.textContent = course.category || "Enrolled";

    li.appendChild(category);
    enrolledList.appendChild(li);
  });
}

enrollBtn.addEventListener("click", () => {
  if (!activeCourse || enrolled.includes(activeCourse.id)) return;

  enrolled.push(activeCourse.id);
  const saved = saveData("learnify_enrollments", enrolled);

  enrollBtn.disabled = true;
  enrollBtn.textContent = "Already Enrolled";
  enrollMessage.textContent = saved
    ? "Enrollment saved! Check My Learning."
    : "Saved for this session only.";

  renderMyCourses();
});

// 8. Contact form
contactForm.addEventListener("submit", event => {
  event.preventDefault();

  const name = $("#name").value.trim();
  const email = $("#email").value.trim();
  const message = $("#message").value.trim();
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  feedback.classList.remove("error");

  if (!name || !email || !message) {
    showFeedback("Please fill in all fields.", true);
  } else if (name.length < 2) {
    showFeedback("Name must have at least 2 characters.", true);
  } else if (!validEmail.test(email)) {
    showFeedback("Enter a valid email address.", true);
  } else if (message.length < 10) {
    showFeedback("Message must have at least 10 characters.", true);
  } else {
    const messages = loadData("learnify_contact_messages");

    messages.push({ name, email, message });

    if (saveData("learnify_contact_messages", messages)) {
      showFeedback("Message saved in this browser. It was not sent to a server.", false);
      contactForm.reset();
    } else {
      showFeedback("Could not save your message.", true);
    }
  }
});

function showFeedback(message, error) {
  feedback.textContent = message;
  feedback.classList.toggle("error", error);
}

// 9. Mobile menu
menuToggle.addEventListener("click", () => {
  const open = mainNav.classList.toggle("open");

  menuToggle.setAttribute("aria-expanded", open);
  menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
});

document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");

    document.querySelectorAll(".nav-link").forEach(item => {
      item.classList.toggle("active", item === link);
    });
  });
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    closeDetails();
  }
});

// 10. Start the page
$("#year").textContent = new Date().getFullYear();

renderMyCourses();
searchCourses("");
