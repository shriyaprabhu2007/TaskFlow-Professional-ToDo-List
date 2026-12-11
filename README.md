# TaskFlow — Professional To-Do List

A responsive task management dashboard built with HTML, CSS and vanilla JavaScript.

## Features
- Add, edit, complete and delete tasks
- High, medium and low priority labels
- All tasks, In progress and Completed filters
- Search tasks by name
- Dashboard statistics and completion progress
- Clear completed tasks
- Responsive desktop and mobile layout
- LocalStorage persistence across page reloads

## Run locally
1. Extract the ZIP archive.
2. Open the folder in VS Code.
3. Open `index.html` with Live Server, or open it directly in a browser.
4. Add tasks, edit them, change their status and refresh the page to test saving.

## LocalStorage explanation
The app stores the task array in the browser using the key `taskflowTasks`.
- `JSON.stringify(tasks)` converts the array into text.
- `localStorage.setItem()` saves the text.
- `localStorage.getItem()` reads it when the app starts.
- `JSON.parse()` converts the saved text back into an array.
A try/catch block handles invalid saved data safely.

## Files
- `index.html` — semantic page structure and edit dialog
- `style.css` — responsive dashboard styling
- `app.js` — task operations, filters, search, statistics and storage

## Before submitting
Test every feature, publish the source code to GitHub, deploy the site (for example with GitHub Pages), and submit both the live app URL and repository URL through your internship dashboard. Review the code and be ready to explain how it works.
