
const loginForm = document.getElementById("loginForm");
const loginSection = document.getElementById("loginSection");
const dashboardSection = document.getElementById("dashboardSection");
const message = document.getElementById("message");

function getToken() {
    return sessionStorage.getItem("token");
}

// LOGIN
loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
        const response = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Login failed");
        }

        sessionStorage.setItem("token", data.token);
        sessionStorage.setItem("role", data.role);

        showDashboard(email, data.role);

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";
    }
});

// SHOW DASHBOARD
function showDashboard(email, role) {
    loginSection.classList.add("hidden");
    dashboardSection.classList.remove("hidden");

    document.getElementById("welcomeMessage").textContent =
        "Welcome, " + email;

    document.getElementById("roleMessage").textContent =
        "You are logged in as " + role;

    document.getElementById("userRole").textContent = role;

    document.getElementById("adminPanel")
        .classList.toggle("hidden", role !== "ADMIN");

    document.getElementById("memberPanel")
        .classList.toggle("hidden", role !== "MEMBER");

    loadBooks();

    if (role === "MEMBER") {
        loadMyRecords();
    }
}
// ADD BOOK
document.getElementById("addBookForm")
.addEventListener("submit", async function(event) {
    event.preventDefault();

    const book = {
        title: document.getElementById("bookTitle").value,
        author: document.getElementById("bookAuthor").value,
        isbn: document.getElementById("bookIsbn").value,
        quantity: Number(document.getElementById("bookQuantity").value)
    };

    try {
        const response = await fetch("/api/books", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + getToken()
            },
            body: JSON.stringify(book)
        });

        if (!response.ok) {
            throw new Error(await response.text());
        }

        document.getElementById("bookMessage").textContent =
            "Book added successfully!";

        document.getElementById("bookMessage").style.color = "green";

        this.reset();
        loadBooks();

    } catch (error) {
        document.getElementById("bookMessage").textContent =
            error.message;
    }
});

// LOAD BOOKS
async function loadBooks() {
    try {
        const response = await fetch("/api/books", {
            headers: {
                "Authorization": "Bearer " + getToken()
            }
        });

        if (!response.ok) {
            throw new Error("Unable to load books");
        }

        const books = await response.json();

        document.getElementById("bookCount").textContent =
            books.length;

        const bookList = document.getElementById("bookList");
        bookList.innerHTML = "";

        books.forEach(book => {
            const card = document.createElement("div");
            card.className = "book-card";

            const title = document.createElement("h3");
            title.textContent = book.title;

            const author = document.createElement("p");
            author.textContent = "Author: " + book.author;

            const isbn = document.createElement("p");
            isbn.textContent = "ISBN: " + book.isbn;

            const quantity = document.createElement("p");
            quantity.textContent = "Available: " + book.quantity;

            card.append(title, author, isbn, quantity);

            if (sessionStorage.getItem("role") === "ADMIN") {
                const actions = document.createElement("div");
                actions.className = "book-actions";

                const editButton = document.createElement("button");
                editButton.textContent = "Update";
                editButton.onclick = () => updateBook(book);

                const deleteButton = document.createElement("button");
                deleteButton.textContent = "Delete";
                deleteButton.className = "delete-btn";
                deleteButton.onclick = () => deleteBook(book.id);

                actions.append(editButton, deleteButton);
                card.appendChild(actions);
            }

            if (sessionStorage.getItem("role") === "MEMBER") {
    const issueButton = document.createElement("button");

    issueButton.textContent = "Issue Book";
    issueButton.disabled = book.quantity <= 0;

    issueButton.onclick = () => issueBook(book.id);

    card.appendChild(issueButton);
}

bookList.appendChild(card);
        });

    } catch (error) {
        document.getElementById("bookList").textContent =
            error.message;
    }
}

// UPDATE BOOK
async function updateBook(book) {
    const title = prompt("Enter book title:", book.title);
    if (title === null) return;

    const author = prompt("Enter author:", book.author);
    if (author === null) return;

    const isbn = prompt("Enter ISBN:", book.isbn);
    if (isbn === null) return;

    const quantity = prompt("Enter quantity:", book.quantity);
    if (quantity === null) return;

    try {
        const response = await fetch("/api/books/" + book.id, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + getToken()
            },
            body: JSON.stringify({
                title,
                author,
                isbn,
                quantity: Number(quantity)
            })
        });

        if (!response.ok) {
            throw new Error(await response.text());
        }

        alert("Book updated successfully!");
        loadBooks();

    } catch (error) {
        alert(error.message);
    }
}

// DELETE BOOK
async function deleteBook(id) {
    if (!confirm("Are you sure you want to delete this book?")) {
        return;
    }

    try {
        const response = await fetch("/api/books/" + id, {
            method: "DELETE",
            headers: {
                "Authorization": "Bearer " + getToken()
            }
        });

        if (!response.ok) {
            throw new Error(await response.text());
        }

        alert("Book deleted successfully!");
        loadBooks();

    } catch (error) {
        alert(error.message);
    }
}

// LOGOUT
document.getElementById("logoutButton")
.addEventListener("click", function() {
    sessionStorage.clear();

    dashboardSection.classList.add("hidden");
    loginSection.classList.remove("hidden");

    loginForm.reset();
    message.textContent = "";
});

async function issueBook(bookId) {
    try {
        const response = await fetch("/api/borrow/" + bookId, {
            method: "POST",
            headers: {
                "Authorization": "Bearer " + getToken()
            }
        });

        if (!response.ok) {
            throw new Error(await response.text());
        }

        alert("Book issued successfully!");

        loadBooks();
        loadMyRecords();

    } catch (error) {
        alert(error.message);
    }
}

async function loadMyRecords() {
    try {
        const response = await fetch("/api/borrow/my-records", {
            headers: {
                "Authorization": "Bearer " + getToken()
            }
        });

        if (!response.ok) {
            throw new Error("Unable to load borrowing history");
        }

        const records = await response.json();

        const container = document.getElementById("myBorrowings");
        container.innerHTML = "";

        if (records.length === 0) {
            container.textContent = "No borrowing records found.";
            return;
        }

        records.forEach(record => {
            const card = document.createElement("div");
            card.className = "book-card";

            const title = document.createElement("h3");
            title.textContent = record.book.title;

            const issueDate = document.createElement("p");
            issueDate.textContent = "Issue Date: " + record.issueDate;

            const status = document.createElement("p");
            status.textContent = "Status: " + record.status;

            card.append(title, issueDate, status);

            if (record.status === "ISSUED") {
                const returnButton = document.createElement("button");
                returnButton.textContent = "Return Book";

                returnButton.onclick = () => returnBook(record.id);

                card.appendChild(returnButton);
            }

            container.appendChild(card);
        });

    } catch (error) {
        document.getElementById("myBorrowings").textContent =
            error.message;
    }
}

async function returnBook(recordId) {
    try {
        const response = await fetch(
            "/api/borrow/return/" + recordId,
            {
                method: "PUT",
                headers: {
                    "Authorization": "Bearer " + getToken()
                }
            }
        );

        if (!response.ok) {
            throw new Error(await response.text());
        }

        alert("Book returned successfully!");

        loadBooks();
        loadMyRecords();

    } catch (error) {
        alert(error.message);
    }
}
