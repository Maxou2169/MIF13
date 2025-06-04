<template>
    <div class="capture-container">
      <h1>Vous êtes capturé !</h1>
      <p>Vous avez été attrapé par un policier. Vous pouvez vous reconnecter pour rejouer.</p>
    </div>
  </template>
  
  
  <style scoped>
  .capture-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100vh;
    text-align: center;
    background-color: #f8d7da;
    color: #721c24;
    padding: 20px;
  }
  
  h1 {
    font-size: 2rem;
    margin-bottom: 1rem;
  }
  
  p {
    font-size: 1.2rem;
    margin-bottom: 2rem;
  }
  </style>