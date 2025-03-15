
const CAS_URL = "https://192.168.75.103:8443/users"
const API_URL = "https://192.168.75.103:8443/api"

let token;

const buildUsersAuthDTO = () => ({
        "username": document.querySelector("#username").nodeValue,
        "password": document.querySelector("#password").nodeValue
    })

// region API Links

const sendRequest__loginCAS = async (userLoginDto) => {
    const req = await fetch(`${CAS_URL}/login`, {
        method: "POST",
        body: userLoginDto
    })
    if (!req.ok)
        console.error("Error while sending the request to the CAS", req)
    return req.headers.get("Auhtorization").slice(7)
}

const sendRequest__API = async (token) => {
    const req = await fetch(`${API_URL}/`, {
        method: "GET",
        headers: {
            "Authorization" : `Bearer ${token}`
        }
    })
    if (!req.ok)
        console.error("Error while sending the request to the API", req)
    return await req.text()
}

// region UI Actions

const loginToCas = async () => {
    token = await sendRequest__loginCAS(buildUsersAuthDTO());
    document.querySelector("#continueButton").style["display"] = "block";
}

const sendToApi = async () => {
    document.querySelector("#apiResult").nodeValue = sendRequest__API(token);
}