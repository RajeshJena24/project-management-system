import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext()

export const AuthProvider = ({children}) => {
    const [authUser, setAuthUser] = useState(null);
    const [loading, setloading] = useState(true);

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem("user"));
        if(user) {
            setAuthUser(user);
        }
        setloading(false);
    }, [])
    
    const login = (userData) => {
        localStorage.setItem("user", JSON.stringify(userData))
        setAuthUser(userData)
    }

    const logout = () => {
        localStorage.removeItem("user");
        setAuthUser(null);
    }

    const signup = login;

    return (
        <AuthContext.Provider value={{authUser, login, signup, logout, loading}}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => useContext(AuthContext);