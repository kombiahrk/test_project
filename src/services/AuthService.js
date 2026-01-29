import axios from 'axios';
// import swal from "sweetalert";
import Swal from "sweetalert2";
import {
    loginConfirmedAction,
    Logout, 
} from '../store/actions/AuthActions';
import { API_URLS } from "../jsx/constant/Constants";

export function signUp(name, email, password) {
    //axios call
    const postData = {
        name,
        email, 
        password,
        returnSecureToken: true,
    };
    return axios.post(
        API_URLS.REGISTER,
        postData,
    );
}

export function login(email, password) {
    const postData = {
        email,
        password,
        returnSecureToken: true,
    };
    return axios.post(
        API_URLS.LOGIN,
        postData,
    );
}

export function formatError(errorResponse) {
    const message = typeof errorResponse === "string"
        ? errorResponse
        : errorResponse?.error?.message || errorResponse?.error;

    switch (message) {
        case 'EMAIL_EXISTS':
            Swal.fire({ icon: 'error', title: 'Oops', text: 'Email already exists' });
            break;

        case 'EMAIL_NOT_FOUND':
            Swal.fire({ icon: 'error', title: 'Oops', text: 'Email not found' });
            break;

        case 'INVALID_PASSWORD':
            Swal.fire({ icon: 'error', title: 'Oops', text: 'Invalid Password' });
            break;

        case 'USER_DISABLED':
            Swal.fire({ icon: 'error', title: 'Oops', text: 'User Disabled' });
            break;

        case 'Unauthorized':
            Swal.fire({ icon: 'error', title: 'Oops', text: 'Invalid email or password' });
            break;

        default:
            Swal.fire({ icon: 'error', title: 'Oops', text: 'Something went wrong' });
    }
}


export function saveTokenInLocalStorage(tokenDetails) {
    return new Promise((resolve, reject) => {
        try {
            tokenDetails.expireDate = new Date(
                new Date().getTime() + tokenDetails.expiresIn * 1000
            );

            localStorage.setItem('userDetails', JSON.stringify(tokenDetails));

            resolve(tokenDetails); 
        } catch (err) {
            reject(err);
        }
    });
}

export function runLogoutTimer(dispatch, timer, navigate) {
    setTimeout(() => {
        //dispatch(Logout(history));
        dispatch(Logout(navigate));
    }, timer);
}

export function checkAutoLogin(dispatch, navigate) {
    const tokenDetailsString = localStorage.getItem('userDetails');
    let tokenDetails = '';
    if (!tokenDetailsString) {
        dispatch(Logout(navigate));
		return;
    }

    tokenDetails = JSON.parse(tokenDetailsString);
    let expireDate = new Date(tokenDetails.expireDate);
    let todaysDate = new Date();

    if (todaysDate > expireDate) {
        dispatch(Logout(navigate));
        return;
    }
		
    dispatch(loginConfirmedAction(tokenDetails));
	
    const timer = expireDate.getTime() - todaysDate.getTime();
    runLogoutTimer(dispatch, timer, navigate);
}
