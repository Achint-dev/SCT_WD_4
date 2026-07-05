# To-Do Web Application - SkillCraft Internship Project 4

## Project Overview
This is a comprehensive, dashboard-driven To-Do Web Application built as part of the SkillCraft Web Development internship. It allows users to track tasks, organize them by category tags, set due dates and times, search tasks in real-time, filter, and sort tasks. The app preserves data persistently using the browser's `localStorage` API.

## Features
- **Task Creation**: Add description, assign a category tag, and specify due dates and times.
- **Task Categories**: Organizes tasks under color-coded badges (General, Work, Personal, Shopping, Study).
- **Interactive Checklist**: Mark tasks as complete or pending, changing their status and visual layout.
- **Double Column Sectioning**: Distinct layout blocks displaying "Pending Tasks" and "Completed Tasks" lists.
- **Quick Counters Dashboard**: Active widgets displaying total, pending, and completed task tallies.
- **Search Engine**: Real-time title search box instantly filtering items on key press.
- **Filter Tabs**: Toggle views between All tasks, Pending tasks, or Completed tasks.
- **Sorting Options**: Sort tasks dynamically by creation order (Newest first, Oldest first).
- **Task Edits**: Full inline editing support; loads task properties back into inputs and updates details on save.
- **Safe Delete Confirmation**: Uses a browser prompt modal to prevent accidental task deletions.
- **Persistence Layer**: Syncs and retrieves items automatically using `localStorage`.
- **Dark Mode Support**: Light/Dark theme selector that preserves choices.

## Technologies Used
- HTML5
- CSS3 (Variables, Flexbox, Grids, Badge layouts)
- Vanilla JavaScript (ES6, CRUD arrays, Search/Sort algorithms, LocalStorage sync)

## Folder Structure
```
SCT_WD_4/
│
├── index.html
├── LICENSE
├── .gitignore
├── README.md
├── css/
│   └── style.css
└── js/
    └── script.js
```

## How to Run
1. Clone or download the folder workspace.
2. Open `index.html` in your web browser.
3. Add a task description, set dates, select category, and click "Add Task".

## GitHub Pages Ready
This project is static and can be deployed instantly to GitHub Pages.

## Screenshots
*(Screenshots Placeholder)*

## License
Licensed under the [MIT License](LICENSE).
