export type Gender='male'|'female'|'unspecified';
export type Employee={number:number;employeeId:string;employeeName:string;gender:Gender;avatar:string};
export type GameState={participantName:string;detectedNumber?:number;employee?:Employee;imageUrl?:string;completed:boolean};
