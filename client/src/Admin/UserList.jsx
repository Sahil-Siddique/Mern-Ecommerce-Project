import React, { useEffect } from 'react'
import '../AdminStyles/UsersList.css'
import PageTitle from '../components/PageTitle'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { Delete, Edit } from '@mui/icons-material'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import { deleteUser, fetchUsers, removeErrors, clearMessage } from '../features/admin/adminSlice'
import Loader from '../components/Loader'

function UserList() {
  const {users, loading, error, deleting, message} = useSelector(state=> state.admin)
  const dispatch = useDispatch()

  useEffect(()=>{
    dispatch(fetchUsers())
  },[dispatch])

  const handleDelete = (userId) =>{
    const isConfirmed = window.confirm('Are you sure you want to delete this user?')
    if(isConfirmed){
      dispatch(deleteUser(userId))
    }
  }

  useEffect(() => {
    if(error){
      toast.error(error, {position: "top-center", autoClose: 3000});
      dispatch(removeErrors())
    }
    if(message){
      toast.success(message, {position: "top-center", autoClose: 3000});
      dispatch(clearMessage())
    }
  },[error, message, dispatch])

  return (
    <>
    {loading ? <Loader /> : (
      <>
      <PageTitle title="All Users" />
      <Navbar />
      <div className="usersList-container">
        <h1 className="usersList-title">All Users</h1>
        <div className="usersList-table-container">
          <table className="usersList-table">
            <thead>
              <tr>
                <th>SR No</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Created At</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user, index)=>(
                <tr key={index}>
                  <td>{index + 1}</td>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.role}</td>
                  <td>{new Date(user.createdAt).toLocaleString()}</td>
                  <td>
                    <Link to={`/admin/user/${user._id}`} className="action-icon edit-icon" ><Edit/></Link>
                    <button className="action-icon delete-icon" onClick={ ()=>handleDelete(user._id) } disabled={deleting[user._id]} >
                      {deleting[user._id] ? <Loader /> : <Delete/>}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <Footer />
      </>
    )}
    </>
  )
}

export default UserList
