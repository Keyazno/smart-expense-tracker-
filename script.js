let loggedUser = JSON.parse(localStorage.getItem("user"));
if(!loggedUser){
    window.location.href = "login.html";
}
let username = loggedUser.username;

let budget = parseFloat(localStorage.getItem(username + "_budget")) || 0;


function logout(){
    localStorage.removeItem("user");
    window.location.href = "login.html";
}

function updateBudgetStatus(){
    let budgetStored = parseFloat(localStorage.getItem(username + "_budget")) || 0;
    let expenses = JSON.parse(localStorage.getItem(username + "_expenses")) || [];
    let totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
    let remaining = budgetStored - totalSpent;

    document.getElementById("budgetStatus").innerText = 
        `Budget: ${budgetStored} | Spent: ${totalSpent} | Remaining: ${remaining}`;
}

function setBudget(){
    let b = parseFloat(document.getElementById("monthlyBudget").value);
    if(!b || b <= 0){
        alert("Enter a valid budget");
        return;
    }

    budget = b;
    localStorage.setItem(username + "_budget", budget);
    alert("Monthly budget set: " + budget);
    updateBudgetStatus();
}

document.getElementById("expenseForm").addEventListener("submit", function(e){
    e.preventDefault();

    let category = document.getElementById("category").value;
    let amount = parseFloat(document.getElementById("amount").value);
    let date = document.getElementById("date").value;

    let userExpenses = JSON.parse(localStorage.getItem(username + "_expenses")) || [];

    let newExpense = { category, amount, date };
    userExpenses.push(newExpense);
    localStorage.setItem(username + "_expenses", JSON.stringify(userExpenses));

    let totalSpent = userExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    if(budget > 0 && totalSpent > budget){
        alert("⚠ Warning: You have exceeded your monthly budget!");
    }

    renderExpenses();
    updateBudgetStatus();
    document.getElementById("expenseForm").reset();
});

function renderExpenses(){
    let userExpenses = JSON.parse(localStorage.getItem(username + "_expenses")) || [];
    let tableBody = document.getElementById("tableBody");
    tableBody.innerHTML = "";

    let totalAmount = 0;
    userExpenses.forEach((exp, index)=>{
        totalAmount += exp.amount;
        let row = document.createElement("tr");

        row.innerHTML = `
            <td>${exp.category}</td>
            <td>${exp.amount}</td>
            <td>${exp.date}</td>
            <td><button onclick="deleteExpense(${index})">Delete</button></td>
        `;
        tableBody.appendChild(row);
    });

    function filterExpenses(){

    let selectedCategory = document.getElementById("filterCategory").value;

    let userExpenses = JSON.parse(localStorage.getItem(username + "_expenses")) || [];

    let tableBody = document.getElementById("tableBody");
    tableBody.innerHTML = "";

    let filteredExpenses;

    if(selectedCategory === "all"){
        filteredExpenses = userExpenses;
    } else {
        filteredExpenses = userExpenses.filter(exp => exp.category === selectedCategory);
    }

    filteredExpenses.forEach((exp, index) => {

        let row = document.createElement("tr");

        row.innerHTML = `
        <td>${exp.category}</td>
        <td>${exp.amount}</td>
        <td>${exp.date}</td>
        <td><button onclick="deleteExpense(${index})">Delete</button></td>
        `;

        tableBody.appendChild(row);
    });

}

function filterByDate(){

    let selected = document.getElementById("filterDate").value;

    let userExpenses = JSON.parse(localStorage.getItem(username + "_expenses")) || [];

    let filteredExpenses = [];

    let today = new Date();
    
    userExpenses.forEach(exp => {
        let expDate = new Date(exp.date);

        if(selected === "all"){
            filteredExpenses.push(exp);
        }
        else if(selected === "today"){
            if(expDate.toDateString() === today.toDateString()){
                filteredExpenses.push(exp);
            }
        }
        else if(selected === "week"){
            
            let firstDay = new Date(today);
            firstDay.setDate(today.getDate() - today.getDay());

        
            let lastDay = new Date(firstDay);
            lastDay.setDate(firstDay.getDate() + 6);

            if(expDate >= firstDay && expDate <= lastDay){
                filteredExpenses.push(exp);
            }
        }
        else if(selected === "month"){
            if(expDate.getMonth() === today.getMonth() && expDate.getFullYear() === today.getFullYear()){
                filteredExpenses.push(exp);
            }
        }
    });

    let tableBody = document.getElementById("tableBody");
    tableBody.innerHTML = "";

    filteredExpenses.forEach((exp, index)=>{
        let row = document.createElement("tr");

        row.innerHTML = `
        <td>${exp.category}</td>
        <td>${exp.amount}</td>
        <td>${exp.date}</td>
        <td><button onclick="deleteExpense(${index})">Delete</button></td>
        `;
        tableBody.appendChild(row);
    });
}


    document.getElementById("totalAmount").innerText = totalAmount;
    document.getElementById("totalEntries").innerText = userExpenses.length;

    updateChart(userExpenses);
}

function deleteExpense(index){
    let userExpenses = JSON.parse(localStorage.getItem(username + "_expenses")) || [];
    userExpenses.splice(index,1);
    localStorage.setItem(username + "_expenses", JSON.stringify(userExpenses));
    renderExpenses();
    updateBudgetStatus();
}

function updateChart(expenses){
    let ctx = document.getElementById("expenseChart").getContext("2d");
    let categories = ["transport","food","shopping","electricity","rent"];
       let totals = categories.map(cat => {
        return expenses.filter(e => e.category === cat).reduce((sum,e)=>sum+e.amount,0);
    });

    if(window.expenseChartInstance) window.expenseChartInstance.destroy();

    window.expenseChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: categories,
            datasets: [{
                label: 'Expenses by Category',
                data: totals,
                backgroundColor: ['red','green','blue','orange','purple']
            }]
        }
    });
}


renderExpenses();
updateBudgetStatus();