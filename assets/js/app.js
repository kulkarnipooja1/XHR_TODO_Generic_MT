const cl = console.log;
const spinner = document.getElementById('spinner');
const todoForm = document.getElementById('todoForm');
const titleControl = document.getElementById('title');
const userIdControl = document.getElementById('userId');
const task = document.getElementById('task');

const addTodoBtn = document.getElementById('addTodoBtn');
const updateTodoBtn = document.getElementById('updateTodoBtn');
const todoContainer = document.getElementById('todoContainer');

let todoArr = [];

const BASE_URL = 'https://jsonplaceholder.typicode.com';
const TODO_URL = `${BASE_URL}/todos`;

function snackbar(msg, icon) {
     Swal.fire({
            title: msg,
            icon: icon,
            timer: 3000
        });
}

function createTodoList(arr){
   
     todoArr = arr;
    let result = '';
    arr.forEach((todo, i) => {
        result += `
            <tr id="${todo.id}">
                <td>${arr.length - i}</td>
                <td>${todo.userId}</td>
                <td>${todo.title}</td>
                <td>${completeIcon(todo.completed)}</td>

                <td>
                    <i class="fa-regular fa-pen-to-square fa-2x text-primary"
                       onclick="onEdit(this)">
                    </i>
                </td>

                <td>
                    <i class="fa-solid fa-trash fa-2x text-danger"
                       onclick="onRemove(this)">
                    </i>
                </td>
            </tr>`;
    });
    todoContainer.innerHTML = result;
}


function makeApiCall(methodName, API_URL, body = null, successCb, errorCb){

    spinner.classList.remove('d-none');
    body = body ? JSON.stringify(body) : null;

    let xhr = new XMLHttpRequest();
    xhr.open(methodName, API_URL, true);
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.send(body);

    xhr.onload = function(){

        if(xhr.status >= 200 && xhr.status <= 299){
            let res = JSON.parse(xhr.response);

            if(methodName === 'GET' && Array.isArray(res)){
                successCb(res.reverse());
            }
            else if(methodName === 'GET'){
                successCb(res);
            }
            else if(methodName === 'POST'){
                let obj = {...JSON.parse(body), id : res.id};
                successCb(obj);
            }
            else if(methodName === 'PUT' || methodName === 'PATCH'){
                successCb(JSON.parse(body));
            }
            else{
                successCb();
            }
        }else{
              errorCb(xhr);
        }
		spinner.classList.add('d-none');
    };

   xhr.onerror = function(){
         errorCb(xhr);
        spinner.classList.add('d-none');
   };
}


makeApiCall('GET', TODO_URL, null, createTodoList, snackbar);

// ADD TODOS
function onTodoSubmit(eve){
    eve.preventDefault();

    let TODO_OBJ = {
        userId : userIdControl.value,
        title : titleControl.value,
        completed : task.value === 'true'
    };
    makeApiCall('POST', TODO_URL, TODO_OBJ, createSingleTodo, snackbar);
}

// createNewTodo()
function createSingleTodo(res){

    let tr = document.createElement('tr');
    tr.id = res.id;
    tr.innerHTML = `
        <td>${todoArr.length + 1}</td>
        <td>${res.userId}</td>
        <td>${res.title}</td>
        <td>${completeIcon(res.completed)}</td>

        <td>
            <i class="fa-regular fa-pen-to-square fa-2x text-primary"
                onclick="onEdit(this)"></i>
        </td>

        <td>
            <i class="fa-solid fa-trash fa-2x text-danger"
                onclick="onRemove(this)"></i>
        </td>`;

    todoContainer.prepend(tr);
    todoForm.reset();
    snackbar(`Todo ID ${res.id} Added Successfully`, 'success');
}

// EDIT
function patchDataInForm(res){

    titleControl.value = res.title;
    userIdControl.value = res.userId;
    task.value = res.completed;

    addTodoBtn.classList.add('d-none');
    updateTodoBtn.classList.remove('d-none');

    todoForm.scrollIntoView({
        behavior : 'smooth',
        block : 'start'
    });
}

function onEdit(ele){

    let EDIT_ID = ele.closest('tr').id;
    localStorage.setItem('EDIT_ID', EDIT_ID);
	
	let EDIT_URL = `${BASE_URL}/todos/${EDIT_ID}`

    makeApiCall('GET', EDIT_URL, null, patchDataInForm, snackbar);
}

// Update
function updateTodoRow(UPDATE_OBJ){

    let tr = document.getElementById(UPDATE_OBJ.id);
    tr.children[1].innerText = UPDATE_OBJ.userId;
    tr.children[2].innerText = UPDATE_OBJ.title;
    tr.children[3].innerHTML = completeIcon(UPDATE_OBJ.completed);
    todoForm.reset();

    updateTodoBtn.classList.add('d-none');
    addTodoBtn.classList.remove('d-none');
    

    setTimeout(() => {
        tr.scrollIntoView({
            behavior : 'smooth',
            block : 'center'
        });
    },300);

    snackbar(`Todo ID ${UPDATE_OBJ.id} Updated Successfully!!!`, 'success');
}

function onTodoUpdate(){

    let UPDATE_ID = localStorage.getItem('EDIT_ID');
	 let UPDATE_URL = `${BASE_URL}/todos/${UPDATE_ID}`

    let UPDATE_OBJ = {
        
        userId : userIdControl.value,
        title : titleControl.value,
        completed : task.value === 'true',
		id : UPDATE_ID
    };

    makeApiCall('PUT', UPDATE_URL, UPDATE_OBJ, updateTodoRow, snackbar);
}

// DELETE
function removeCallback(){

    let REMOVE_ID = localStorage.getItem('REMOVE_ID');
    document.getElementById(REMOVE_ID).remove();

    snackbar(`Todo ID ${REMOVE_ID} is Deleted Successfully!!!`,'success');
}

function onRemove(ele){

    let REMOVE_ID = ele.closest('tr').id;
    localStorage.setItem('REMOVE_ID', REMOVE_ID);

    Swal.fire({
        title : 'Are you sure, do you want to remove the Todo?',
        text : 'Delete this Todo?',
        icon : 'warning',
        showCancelButton : true,
        confirmButtonText : 'Yes Delete'
    })
    .then(result => {

        if(result.isConfirmed){
			let REMOVE_URL = `${BASE_URL}/todos/${REMOVE_ID}`
          makeApiCall('DELETE', REMOVE_URL, null, removeCallback, snackbar);
        }
    });
}


function completeIcon(status){
    return status
        ? `<i class="fa-solid fa-square-check fa-2x text-success"></i>`
        : `<i class="fa-solid fa-square-xmark fa-2x text-danger"></i>`;
}   

todoForm.addEventListener('submit', onTodoSubmit);
updateTodoBtn.addEventListener('click', onTodoUpdate);
