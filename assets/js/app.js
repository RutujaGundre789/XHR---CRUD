const cl = console.log;

const BASE_URL = 'https://jsonplaceholder.typicode.com';
const POST_URL = `${BASE_URL}/posts`;

const postContainer = document.getElementById('postContainer');
const postForm = document.getElementById('postForm');
const titleControl = document.getElementById('title');
const bodyControl = document.getElementById('body');
const userIdControl = document.getElementById('userId');
const spinner = document.getElementById('spinner');
const addPostBtn = document.getElementById('addPostBtn');
const updatePostBtn = document.getElementById('updatePostBtn');

let postsArr = [];
function snackBar(msg,icon){
    Swal.fire({
        title : msg,
        icon : icon,
        timer : 3000
    })
}

const createPostcards = arr => {
    let result = ``
    for(let i = arr.length-1; i >= 0; i--){
        result += `
                    <div class="col-md-4" id="${arr[i].id}">
                        <div class="card h-100">
                           <div class="card-header">
                                <h3>${arr[i].title}</h3>
                           </div>
                           <div class="card-body">
                                <p class="m-0">${arr[i].body}</p>
                           </div>
                           <div class="card-footer d-flex justify-content-between">
                                <button onclick = "onEdit(this)" class="btn btn-sm btn-outline-primary">Edit</button>
                                <button onclick = "onRemove(this)" class="btn btn-sm btn-outline-danger">Remove</button>
                           </div>
                        </div>
                    </div>
                 `
    }
    postContainer.innerHTML = result
}

//createPostcards(postsArr)
fetchBlogs()
function fetchBlogs(){
    spinner.classList.remove('d-none')
    let xhr = new XMLHttpRequest()
    xhr.open('GET', POST_URL, true)
    xhr.send()
    xhr.onload = function(){
        if(xhr.status >= 200 && xhr.status <= 299){
            let postsArr = JSON.parse(xhr.response)
            createPostcards(postsArr)
            spinner.classList.add('d-none')
        }else{
            snackBar(`something went wrong!!!`, 'error')
            spinner.classList.add('d-none')
        }
    }
}

function onPostSubmit(eve){
    eve.preventDefault()
    let POST_OBJ = {
        title : titleControl.value,
        body : bodyControl.value,
        userId : userIdControl.value
    }
    //cl(POST_OBJ)

    spinner.classList.remove('d-none')
    let xhr = new XMLHttpRequest()
    xhr.open('POST', POST_URL, true)
    xhr.send(JSON.stringify(POST_OBJ))
    xhr.onload = function(){
        if(xhr.status >= 200 && xhr.status <= 299){
         postForm.reset()
        let res = JSON.parse(xhr.response)
        let col = document.createElement('div')
        col.className = `col-md-4 mb-4`
        col.id = res.id;
        col.innerHTML = `
                        <div class="card h-100">
                           <div class="card-header">
                                <h3>${POST_OBJ.title}</h3>
                           </div>
                           <div class="card-body">
                                <p class="m-0">${POST_OBJ.body}</p>
                           </div>
                           <div class="card-footer d-flex justify-content-between">
                                <button onclick = "onEdit(this)" class="btn btn-sm btn-outline-primary">Edit</button>
                                <button onclick = "onRemove(this)" class="btn btn-sm btn-outline-danger">Remove</button>
                           </div>
                        </div>
                    </div> 
                `
    postContainer.prepend(col)
    spinner.classList.add('d-none')
    snackBar(`New post with id ${res.id} is added successfully!!!`, 'success')
    }else{
        snackBar(`something went wrong!!!`, 'error')
        spinner.classList.add('d-none')
    }
  }
}

function onEdit(ele){
    let EDIT_ID = ele.closest('.col-md-4').id
    let EDIT_URL = `${BASE_URL}/posts/${EDIT_ID}`
    localStorage.setItem('EDIT_ID', EDIT_ID)
    spinner.classList.remove('d-none')
    let xhr = new XMLHttpRequest()
    xhr.open('GET', EDIT_URL, true)
    xhr.send(null)
    xhr.onload = function(){
        if(xhr.status >= 200 && xhr.status < 300){
            let PostObj = JSON.parse(xhr.response)
            cl(PostObj)
            titleControl.value = PostObj.title;
            bodyControl.value = PostObj.body;
            userIdControl.value = PostObj.userId;

            updatePostBtn.classList.remove('d-none')
            addPostBtn.classList.add('d-none')
            spinner.classList.add('d-none')
            snackBar(`the post with id ${EDIT_ID} is fetched successfully!!!`, 'success')
        }else{
            snackBar(`Something went wrong!!!`, 'error')
            spinner.classList.add('d-none')
        }
    }
}

function onPostUpdate(){
    let UPDATE_ID = localStorage.getItem('EDIT_ID')
    localStorage.removeItem('EDIT_ID')
    let UPDATED_OBJ = {
        title : titleControl.value,
        body : bodyControl.value,
        userId : userIdControl.value,
        id : UPDATE_ID
    }
    cl(UPDATED_OBJ)
    let UPDATE_URL = `${BASE_URL}/posts/${UPDATE_ID}`
    spinner.classList.remove('d-none')
    let xhr = new XMLHttpRequest()
    xhr.open("PATCH", UPDATE_URL,true);
    xhr.send(JSON.stringify(UPDATED_OBJ))
    xhr.onload = function(){
        if(xhr.status >= 200 && xhr.status <= 299){
            let res = JSON.parse(xhr.response)
            cl(res)
            postForm.reset();
            let col = document.getElementById(UPDATE_ID)
            let h3 = col.querySelector('.card-header h3')
            let p = col.querySelector('.card-body p')
            h3.innerText = UPDATED_OBJ.title;
            p.innerText = UPDATED_OBJ.body;
            updatePostBtn.classList.add('d-none')
            addPostBtn.classList.remove('d-none')
            spinner.classList.add('d-none')
            snackBar(`The post with id ${UPDATE_ID} is updated successfully!!!`, 'success')
        }else{
            snackBar(`Something went wrong!!!`, 'error')
            spinner.classList.add('d-none')
        }
    }
}

function onRemove(ele){
    Swal.fire({
        title : `Are you sure, you want to remove this post`,
        showCancelButton : true,
        confirmButtonText : `remove`,
    }).then(result => {
        cl(result)
        if(result.isConfirmed){
            let REMOVE_ID = ele.closest('.col-md-4').id
            let REMOVE_URL = `${BASE_URL}/posts/${REMOVE_ID}`
            spinner.classList.remove('d-none')
            let xhr = new XMLHttpRequest()
            xhr.open("DELETE", REMOVE_URL,true)
            xhr.send()
            xhr.onload = function(){
                if(xhr.status >= 200 && xhr.status <= 299){
                    ele.closest('.col-md-4').remove()
                    snackBar(`The post with id ${REMOVE_ID} is removed successfully!!!`, 'success')
                    spinner.classList.add('d-none')
                }else{
                    snackBar(`Something went wrong!!!`, 'error')
                    spinner.classList.add('d-none')
                }
            }
        }
    })
}
postForm.addEventListener('submit', onPostSubmit)
updatePostBtn.addEventListener('click', onPostUpdate)