// src/App.js
import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";

import RegisterForm from "./page/RegisterForm";
import UserListPage from "./page/UserListPage";
import ProfilePage from "./page/ProfilePage";
import LoginForm from "./page/LoginForm";


const App = () => {
  return (
    <Router>
      <Routes>
        {/* <Route path="/" element={<HomePage />} />
        <Route path="/singularis-group" element={<SingularisGroup />} /> */}
       
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/login" element={<LoginForm />} />
        <Route path="/register" element={<RegisterForm />} />
        <Route path="/user" element={<UserListPage />} />
     
       
      </Routes>
    </Router>
  );
};

export default App;
