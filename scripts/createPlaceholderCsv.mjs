import fs from 'node:fs';
const genders=['male','female','unspecified'];
const lines=['employeeId,employeeName,gender,avatarPreference'];
for(let i=1;i<=89;i++){const id=String(i).padStart(3,'0');lines.push(`TEST${id},Test Employee ${id},${genders[(i-1)%3]},`)}
fs.writeFileSync('employees.example.csv',lines.join('\n')+'\n');
console.log('Created 89 clearly labelled synthetic test records.');
