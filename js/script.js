function login() {
    let username = document.getElementById("username").value;
    let password = document.getElementById("password").value;
    let error = document.getElementById("error");

    if (username === "admin" && password === "admin123") {
        localStorage.setItem("role", "admin");
        window.location.href = "dashboard.html";
    }
    else if (username === "user" && password === "user123") {
        localStorage.setItem("role", "user");
        window.location.href = "dashboard.html";
    }
    else {
        error.innerText = "Invalid Username or Password";
    }
}

//Role Control and Logout
window.onload = function() {
    let role = localStorage.getItem("role");

    if (role === "user") {
        let menu = document.getElementById("maintenanceMenu");
        if(menu){
            menu.style.display = "none";
        }
    }

    if (!role && window.location.pathname.includes("dashboard")) {
        window.location.href = "index.html";
    }
}

function logout() {
    localStorage.removeItem("role");
    window.location.href = "index.html";
}


//AddBook Logic
function addBook() {

    let type = document.querySelector('input[name="type"]:checked').value;
    let name = document.getElementById("bookName").value;
    let author = document.getElementById("authorName").value;
    let serial = document.getElementById("serialNo").value;
    let error = document.getElementById("error");

    if (name === "" || author === "" || serial === "") {
        error.innerText = "All fields are mandatory";
        return;
    }

    let books = JSON.parse(localStorage.getItem("books")) || [];

    let newBook = {
        id: Date.now(),
        type: type,
        name: name,
        author: author,
        serial: serial,
        available: true
    };

    books.push(newBook);
    localStorage.setItem("books", JSON.stringify(books));

    error.innerText = "Book Added Successfully!";
}


//search logic
function searchBook() {

    let name = document.getElementById("searchName").value.toLowerCase();
    let type = document.getElementById("searchType").value;
    let error = document.getElementById("error");
    let resultsDiv = document.getElementById("results");

    resultsDiv.innerHTML = "";
    error.innerText = "";

    if (name === "" && type === "") {
        error.innerText = "Please enter book name or select type";
        return;
    }

    let books = JSON.parse(localStorage.getItem("books")) || [];

    let filtered = books.filter(book => {
        return book.available === true &&
            (name === "" || book.name.toLowerCase().includes(name)) &&
            (type === "" || book.type === type);
    });

    if (filtered.length === 0) {
        resultsDiv.innerHTML = "<p>No Books Found</p>";
        return;
    }

    let table = `
        <table border="1" style="margin:auto;">
            <tr>
                <th>Select</th>
                <th>Name</th>
                <th>Author</th>
                <th>Type</th>
            </tr>
    `;

    filtered.forEach(book => {
        table += `
            <tr>
                <td>
                    <input type="radio" name="selectedBook" 
                    value="${book.id}">
                </td>
                <td>${book.name}</td>
                <td>${book.author}</td>
                <td>${book.type}</td>
            </tr>
        `;
    });

    table += `</table><br>
        <button onclick="goToIssue()">Issue Book</button>
    `;

    resultsDiv.innerHTML = table;
}


//Selection + Redirect Logic
function goToIssue() {

    let selected = document.querySelector('input[name="selectedBook"]:checked');

    if (!selected) {
        alert("Please select a book");
        return;
    }

    localStorage.setItem("selectedBookId", selected.value);

    window.location.href = "bookIssue.html";
}


//Issue Logic
window.addEventListener("load", function () {

    if (window.location.pathname.includes("bookIssue")) {

        let bookId = localStorage.getItem("selectedBookId");
        let books = JSON.parse(localStorage.getItem("books")) || [];

        let book = books.find(b => b.id == bookId);

        if (!book) return;

        document.getElementById("bookName").value = book.name;
        document.getElementById("authorName").value = book.author;

        let today = new Date().toISOString().split("T")[0];
        document.getElementById("issueDate").setAttribute("min", today);
        document.getElementById("issueDate").value = today;

        let returnDate = new Date();
        returnDate.setDate(returnDate.getDate() + 15);
        let maxDate = returnDate.toISOString().split("T")[0];

        document.getElementById("returnDate").value = maxDate;
        document.getElementById("returnDate").setAttribute("max", maxDate);
    }
});



//confirm issue function
function issueBook() {

    let issueDate = document.getElementById("issueDate").value;
    let returnDate = document.getElementById("returnDate").value;
    let error = document.getElementById("error");

    if (issueDate === "" || returnDate === "") {
        error.innerText = "Please fill required fields";
        return;
    }

    let bookId = localStorage.getItem("selectedBookId");
    let books = JSON.parse(localStorage.getItem("books")) || [];

    books = books.map(book => {
        if (book.id == bookId) {
            book.available = false;
            book.issueDate = issueDate;
            book.returnDate = returnDate;
        }
        return book;
    });

    localStorage.setItem("books", JSON.stringify(books));

    let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

    transactions.push({
        bookId: bookId,
        action: "Issued",
        date: issueDate
    });

    localStorage.setItem("transactions", JSON.stringify(transactions));

    error.innerText = "Book Issued Successfully!";
}



//Auto populate return page
window.addEventListener("load", function () {

    if (window.location.pathname.includes("returnBook")) {

        let books = JSON.parse(localStorage.getItem("books")) || [];

        // Find first issued book (available = false)
        let book = books.find(b => b.available === false);

        if (!book) return;

        localStorage.setItem("returnBookId", book.id);

        document.getElementById("bookName").value = book.name;
        document.getElementById("authorName").value = book.author;
        document.getElementById("issueDate").value = book.issueDate;
        document.getElementById("returnDate").value = book.returnDate;
    }
});



//Confirm Return and Go to fine Page
function confirmReturn() {

    let serial = document.getElementById("serialNo").value;
    let returnDate = document.getElementById("returnDate").value;
    let error = document.getElementById("error");

    if (serial === "" || returnDate === "") {
        error.innerText = "All required fields must be filled";
        return;
    }

    localStorage.setItem("actualReturnDate", returnDate);

    window.location.href = "finePay.html";
}



//Fine Calculation Logic
window.addEventListener("load", function () {

    if (window.location.pathname.includes("finePay")) {

        let books = JSON.parse(localStorage.getItem("books")) || [];
        let bookId = localStorage.getItem("returnBookId");

        let book = books.find(b => b.id == bookId);
        if (!book) return;

        let actualReturn = localStorage.getItem("actualReturnDate");

        document.getElementById("bookName").innerText = book.name;
        document.getElementById("issueDate").innerText = book.issueDate;
        document.getElementById("expectedReturn").innerText = book.returnDate;
        document.getElementById("actualReturn").innerText = actualReturn;

        let fine = calculateFine(book.returnDate, actualReturn);

        document.getElementById("fineAmount").innerText = fine;

        localStorage.setItem("calculatedFine", fine);
    }
});


function calculateFine(expectedDate, actualDate) {

    let expected = new Date(expectedDate);
    let actual = new Date(actualDate);

    let diff = (actual - expected) / (1000 * 60 * 60 * 24);

    if (diff > 0) {
        return diff * 5; // ₹5 per day
    }

    return 0;
}

function completeReturn() {

    let fine = parseInt(localStorage.getItem("calculatedFine"));
    let finePaid = document.getElementById("finePaid").checked;
    let error = document.getElementById("error");

    if (fine > 0 && !finePaid) {
        error.innerText = "Please pay fine before confirming";
        return;
    }

    let books = JSON.parse(localStorage.getItem("books")) || [];
    let bookId = localStorage.getItem("returnBookId");

    books = books.map(book => {
        if (book.id == bookId) {
            book.available = true;
            delete book.issueDate;
            delete book.returnDate;
        }
        return book;
    });

    localStorage.setItem("books", JSON.stringify(books));

    let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

transactions.push({
    bookId: bookId,
    action: "Returned",
    date: new Date().toISOString().split("T")[0],
    fine: fine
});

localStorage.setItem("transactions", JSON.stringify(transactions));


    error.innerText = "Book Returned Successfully!";
}



//Membership logic
function addMembership() {

    let name = document.getElementById("memberName").value;
    let email = document.getElementById("email").value;
    let duration = document.querySelector('input[name="duration"]:checked').value;
    let error = document.getElementById("error");

    if (name === "" || email === "") {
        error.innerText = "All fields are mandatory";
        return;
    }

    let memberships = JSON.parse(localStorage.getItem("memberships")) || [];

    let startDate = new Date();
    let endDate = new Date();
    endDate.setMonth(endDate.getMonth() + parseInt(duration));

    let newMember = {
        id: Date.now(),
        name: name,
        email: email,
        startDate: startDate.toISOString().split("T")[0],
        endDate: endDate.toISOString().split("T")[0],
        status: "Active"
    };

    memberships.push(newMember);
    localStorage.setItem("memberships", JSON.stringify(memberships));

    error.innerText = "Membership Added Successfully!";
}



//Load membership logic
function loadMembership() {

    let id = document.getElementById("membershipId").value;
    let error = document.getElementById("error");

    let memberships = JSON.parse(localStorage.getItem("memberships")) || [];

    let member = memberships.find(m => m.id == id);

    if (!member) {
        error.innerText = "Membership Not Found";
        return;
    }

    document.getElementById("membershipDetails").style.display = "block";
    document.getElementById("memberName").innerText = member.name;
    document.getElementById("memberEmail").innerText = member.email;
    document.getElementById("expiryDate").innerText = member.endDate;

    localStorage.setItem("currentMembershipId", id);
}


//update/ cancel logic
function updateMembership() {

    let option = document.querySelector('input[name="updateOption"]:checked').value;
    let memberships = JSON.parse(localStorage.getItem("memberships")) || [];
    let id = localStorage.getItem("currentMembershipId");

    memberships = memberships.map(member => {

        if (member.id == id) {

            if (option === "extend") {

                let newEnd = new Date(member.endDate);
                newEnd.setMonth(newEnd.getMonth() + 6);

                member.endDate = newEnd.toISOString().split("T")[0];

            } else if (option === "cancel") {

                member.status = "Cancelled";
            }
        }

        return member;
    });

    localStorage.setItem("memberships", JSON.stringify(memberships));

    document.getElementById("error").innerText =
        option === "extend" ? "Membership Extended!" : "Membership Cancelled!";
}


//Report logic
function loadReports() {
    console.log("reports loaded");
    let books = JSON.parse(localStorage.getItem("books")) || [];
    let memberships = JSON.parse(localStorage.getItem("memberships")) || [];

    // -------- Available Books --------
    let available = books.filter(b => b.available === true);

    let availableHTML = createBookTable(available);
    document.getElementById("availableBooks").innerHTML = availableHTML;

    // -------- Issued Books --------
    let issued = books.filter(b => b.available === false);

    let issuedHTML = createBookTable(issued);
    document.getElementById("issuedBooks").innerHTML = issuedHTML;

    // -------- Membership Report --------
    let memberHTML = `
        <table border="1" style="margin:auto;">
            <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Expiry Date</th>
                <th>Status</th>
            </tr>
    `;

    memberships.forEach(m => {
        memberHTML += `
            <tr>
                <td>${m.id}</td>
                <td>${m.name}</td>
                <td>${m.email}</td>
                <td>${m.endDate}</td>
                <td>${m.status}</td>
            </tr>
        `;
    });

    memberHTML += `</table>`;

    document.getElementById("membershipReport").innerHTML = memberHTML;


    // -------- Transaction History --------

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

let transHTML = `
<table border="1" style="margin:auto;">
<tr>
    <th>Book ID</th>
    <th>Action</th>
    <th>Date</th>
    <th>Fine</th>
</tr>
`;

transactions.forEach(t => {
    transHTML += `
    <tr>
        <td>${t.bookId}</td>
        <td>${t.action}</td>
        <td>${t.date}</td>
        <td>${t.fine ? t.fine : "-"}</td>
    </tr>
    `;
});

transHTML += `</table>`;

document.getElementById("transactionHistory").innerHTML = transHTML;


// -------- Chart Section --------

// -------- Chart Section --------

let totalBooks = books.length;
let issuedCount = books.filter(b => b.available === false).length;
let availableCount = books.filter(b => b.available === true).length;

let canvas = document.getElementById("booksChart");

if (!canvas) return;

let ctx = canvas.getContext("2d");

// Destroy previous chart if exists
if (window.booksChartInstance) {
    window.booksChartInstance.destroy();
}

window.booksChartInstance = new Chart(ctx, {
    type: "bar",
    data: {
        labels: ["Total Books", "Issued Books", "Available Books"],
        datasets: [{
            label: "Library Overview",
            data: [totalBooks, issuedCount, availableCount],
            backgroundColor: ["#3498db", "#e74c3c", "#2ecc71"]
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            y: {
                beginAtZero: true
            }
        }
    }
});


}


//Reusable book table
function createBookTable(bookArray) {

    if (bookArray.length === 0) {
        return "<p>No Records Found</p>";
    }

    let table = `
        <table border="1" style="margin:auto;">
            <tr>
                <th>Name</th>
                <th>Author</th>
                <th>Type</th>
                <th>Status</th>
                <th>Action</th>
            </tr>
    `;

    bookArray.forEach(book => {
        table += `
            <tr>
                <td>${book.name}</td>
                <td>${book.author}</td>
                <td>${book.type}</td>
                <td>${book.available ? "Available" : "Issued"}</td>
                <td>${book.available ? "Available" : "Issued"}</td>
<td>
    <button onclick="deleteBook(${book.id})">Delete</button>
</td>

            </tr>
        `;
    });

    table += `</table>`;


    return table;
}


//dashboard stats 
window.addEventListener("load", function () {

    if (window.location.pathname.includes("dashboard")) {

        let books = JSON.parse(localStorage.getItem("books")) || [];
        let memberships = JSON.parse(localStorage.getItem("memberships")) || [];

        let totalBooks = books.length;
        let issuedCount = books.filter(b => b.available === false).length;
        let activeMembers = memberships.filter(m => m.status === "Active").length;

        document.getElementById("totalBooks").innerText = totalBooks;
        document.getElementById("issuedCount").innerText = issuedCount;
        document.getElementById("activeMembers").innerText = activeMembers;
    }
});



function deleteBook(id) {

    let books = JSON.parse(localStorage.getItem("books")) || [];

    books = books.filter(book => book.id != id);

    localStorage.setItem("books", JSON.stringify(books));

    loadReports(); // refresh report
}


function loadBook() {

    let id = document.getElementById("searchBookId").value;
    let books = JSON.parse(localStorage.getItem("books")) || [];
    let error = document.getElementById("error");

    let book = books.find(b => b.id == id);

    if (!book) {
        error.innerText = "Book Not Found";
        return;
    }

    document.getElementById("updateSection").style.display = "block";

    document.getElementById("bookName").value = book.name;
    document.getElementById("authorName").value = book.author;
    document.getElementById("serialNo").value = book.serial;

    document.querySelector(`input[name="type"][value="${book.type}"]`).checked = true;

    localStorage.setItem("currentBookId", id);
}



function updateBook() {

    let id = localStorage.getItem("currentBookId");
    let name = document.getElementById("bookName").value;
    let author = document.getElementById("authorName").value;
    let serial = document.getElementById("serialNo").value;
    let type = document.querySelector('input[name="type"]:checked').value;
    let error = document.getElementById("error");

    if (name === "" || author === "" || serial === "") {
        error.innerText = "All fields mandatory";
        return;
    }

    let books = JSON.parse(localStorage.getItem("books")) || [];

    books = books.map(book => {
        if (book.id == id) {
            book.name = name;
            book.author = author;
            book.serial = serial;
            book.type = type;
        }
        return book;
    });

    localStorage.setItem("books", JSON.stringify(books));

    error.innerText = "Book Updated Successfully!";
}


function searchReport() {

    let keyword = document.getElementById("reportSearch").value.toLowerCase();
    let books = JSON.parse(localStorage.getItem("books")) || [];

    let filtered = books.filter(book =>
        book.name.toLowerCase().includes(keyword) ||
        book.author.toLowerCase().includes(keyword)
    );

    document.getElementById("availableBooks").innerHTML =
        createBookTable(filtered);
}



function toggleDarkMode() {

    document.body.classList.toggle("dark-mode");

    if (document.body.classList.contains("dark-mode")) {
        localStorage.setItem("theme", "dark");
    } else {
        localStorage.setItem("theme", "light");
    }
}

window.addEventListener("load", function() {
    if (localStorage.getItem("theme") === "dark") {
        document.body.classList.add("dark-mode");
    }
});






