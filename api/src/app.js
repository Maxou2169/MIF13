const express = require('express')
const jwtDecode = require('jwt-decode')
const app = express()

const PORT = 3000

const CAS_URL = "https://localhost:8433/users"

app.get('/', async (req, res) => {
  const token = req.headers.authorization.slice(7);
  const origin = req.headers.origin;

  const validationReq = await fetch(`${CAS_URL}/validate` + new URLSearchParams({
    jwt: token,
    origin
  }))

  res.status(validationReq.status == 204 ? 200 : validationReq.status);
  
  if (validationReq.status == 204)
    res.send(`Bonjour ${jwtDecode.jwtDecode(token).sub}`)
})

app.listen(PORT, () => {
  console.log(`Example app listening on port ${PORT}`)
})
