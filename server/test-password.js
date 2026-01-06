const password = 'dowekd12sdf#4';
const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>])/;
console.log('Password:', password);
console.log('Regex test:', regex.test(password));
console.log('Has lowercase:', /[a-z]/.test(password));
console.log('Has uppercase:', /[A-Z]/.test(password));
console.log('Has digit:', /\d/.test(password));
console.log('Has special char:', /[!@#$%^&*(),.?":{}|<>]/.test(password));