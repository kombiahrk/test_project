import {
    formatError,
    login,
    runLogoutTimer,
    saveTokenInLocalStorage,
    signUp,
} from '../../services/AuthService';


export const SIGNUP_CONFIRMED_ACTION = '[signup action] confirmed signup';  
export const SIGNUP_FAILED_ACTION = '[signup action] failed signup';
export const LOGIN_CONFIRMED_ACTION = '[login action] confirmed login';
export const LOGIN_FAILED_ACTION = '[login action] failed login';
export const LOADING_TOGGLE_ACTION = '[Loading action] toggle loading';
export const LOGOUT_ACTION = '[Logout action] logout action';
export const NAVTOGGLE = 'NAVTOGGLE';

 

export function signupAction(name, email, password, navigate) {
	
    return (dispatch) => {
        signUp(name, email, password)
        .then((response) => {
            saveTokenInLocalStorage(response.data);
            runLogoutTimer(
                dispatch,
                response.data.expiresIn * 1000,
                //history,
            );
            dispatch(confirmedSignupAction(response.data));
           setTimeout(() => {
                navigate('/dashboard');
            }, 100); 
			//history.push('/dashboard');
        })
        .catch((error) => {
            const errorMessage = formatError(error.response.data);
            dispatch(signupFailedAction(errorMessage));
        });
    };
}

export function Logout(navigate) {
	
    localStorage.clear();
    sessionStorage.clear();
    document.cookie.split(";").forEach((c) => {
      document.cookie = c
        .replace(/^ +/, "")
        .replace(/=.*/, `=;expires=${new Date(0).toUTCString()};path=/`);
    });
    
    navigate("/login");
	return {
        type: LOGOUT_ACTION,
    };
}
 
export function loginAction(email, password, navigate) {
    return (dispatch) => {
        login(email, password)
            .then((response) => { 
                saveTokenInLocalStorage(response.data);
                runLogoutTimer(
                    dispatch, 
                    response.data.expiresIn * 1000,
                    navigate,
                );
                dispatch(loginConfirmedAction(response.data));	
                setTimeout(() => {
                   
                }, 2000); 
                
                if(response.data.userType === "admin")		              
                    navigate('/admin-dashboard');  
                else if(response.data.userType === "staff")		              
                    navigate('/staff-dashboard');  
                else  
                    navigate('/dashboard');              
            })
            .catch((error) => {
                let errorMessage = "Something went wrong";

                // Check if backend returned validation errors
                if (error.response?.data) {
                    const data = error.response.data;

                    // Validation errors exist
                    if (data.errors) {
                        const fieldErrors = Object.values(data.errors)
                            .flat()
                            .join(" "); // join all messages
                        errorMessage = fieldErrors;
                    } else if (data.message) {
                        errorMessage = data.message;
                    }
                }

                dispatch(loginFailedAction(errorMessage));
            });
    };
}


export function loginFailedAction(data) {
    return {
        type: LOGIN_FAILED_ACTION,
        payload: data,
    };
}

export function loginConfirmedAction(data) {
    return {
        type: LOGIN_CONFIRMED_ACTION,
        payload: data,
    };
}

export function confirmedSignupAction(payload) {
    return {
        type: SIGNUP_CONFIRMED_ACTION,
        payload,
    };
}

export function signupFailedAction(message) {
    return {
        type: SIGNUP_FAILED_ACTION,
        payload: message,
    };
}

export function loadingToggleAction(status) {
    return {
        type: LOADING_TOGGLE_ACTION,
        payload: status,
    };
}
export const navtoggle = () => {    
    return {        
      type: 'NAVTOGGLE',
    };
};