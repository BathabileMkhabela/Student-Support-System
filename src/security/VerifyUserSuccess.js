import React from "react";
import GoogleLoginButton from "./GoogleLoginButton";
import NavBar from "../components/NavBar";
import { NavLink } from "react-router-dom";

function VerifyUserSuccess() {
    return (
        <>
        <NavBar />
        <div className="container d-flex justify-content-center align-items-center vh-100">
            <div className="card text-center p-4 shadow-lg">
                <h2 className="card-title text-success mb-3">
                    User Verified Successfully!
                </h2>

                <p className="card-text mb-4">
                    Please click on the button below to continue...
                </p>

                <GoogleLoginButton /> Or click <NavLink to="/login">here</NavLink> to login.
            </div>
        </div>
        </>
    );
}

export default VerifyUserSuccess;
