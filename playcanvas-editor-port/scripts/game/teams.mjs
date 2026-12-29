// Featured arcade rosters. These are selectable name pools, not official current squads.
export const GAME_TEAMS = Object.freeze([
    { name: 'India', color: [0.12, 0.30, 0.78], players: ['Rohit Sharma', 'Virat Kohli', 'Shubman Gill', 'Suryakumar Yadav', 'Hardik Pandya', 'Jasprit Bumrah', 'Ravindra Jadeja', 'Rishabh Pant'] },
    { name: 'Australia', color: [0.80, 0.56, 0.08], players: ['Pat Cummins', 'Travis Head', 'Steve Smith', 'Glenn Maxwell', 'Mitchell Starc', 'Josh Hazlewood', 'David Warner', 'Marcus Stoinis'] },
    { name: 'England', color: [0.12, 0.31, 0.65], players: ['Jos Buttler', 'Joe Root', 'Ben Stokes', 'Harry Brook', 'Jofra Archer', 'Adil Rashid', 'Jonny Bairstow', 'Mark Wood'] },
    { name: 'New Zealand', color: [0.12, 0.15, 0.18], players: ['Kane Williamson', 'Devon Conway', 'Daryl Mitchell', 'Rachin Ravindra', 'Mitchell Santner', 'Trent Boult', 'Tim Southee', 'Glenn Phillips'] },
    { name: 'South Africa', color: [0.08, 0.43, 0.25], players: ['Aiden Markram', 'Quinton de Kock', 'Heinrich Klaasen', 'David Miller', 'Kagiso Rabada', 'Anrich Nortje', 'Marco Jansen', 'Keshav Maharaj'] },
    { name: 'Pakistan', color: [0.05, 0.37, 0.20], players: ['Babar Azam', 'Mohammad Rizwan', 'Shaheen Afridi', 'Fakhar Zaman', 'Shadab Khan', 'Naseem Shah', 'Haris Rauf', 'Imam-ul-Haq'] },
    { name: 'Sri Lanka', color: [0.13, 0.27, 0.57], players: ['Kusal Mendis', 'Pathum Nissanka', 'Charith Asalanka', 'Wanindu Hasaranga', 'Maheesh Theekshana', 'Dasun Shanaka', 'Dushmantha Chameera', 'Angelo Mathews'] },
    { name: 'Bangladesh', color: [0.08, 0.39, 0.26], players: ['Shakib Al Hasan', 'Litton Das', 'Mushfiqur Rahim', 'Taskin Ahmed', 'Mustafizur Rahman', 'Mehidy Hasan', 'Mahmudullah', 'Towhid Hridoy'] },
    { name: 'Afghanistan', color: [0.13, 0.39, 0.69], players: ['Rashid Khan', 'Rahmanullah Gurbaz', 'Ibrahim Zadran', 'Mohammad Nabi', 'Azmatullah Omarzai', 'Mujeeb Ur Rahman', 'Fazalhaq Farooqi', 'Najibullah Zadran'] },
    { name: 'Chennai Super Kings', color: [0.91, 0.62, 0.10], players: ['MS Dhoni', 'Ruturaj Gaikwad', 'Ravindra Jadeja', 'Shivam Dube', 'Deepak Chahar', 'Matheesha Pathirana', 'Devon Conway', 'Moeen Ali'] },
    { name: 'Mumbai Indians', color: [0.08, 0.27, 0.67], players: ['Rohit Sharma', 'Hardik Pandya', 'Suryakumar Yadav', 'Jasprit Bumrah', 'Tilak Varma', 'Ishan Kishan', 'Tim David', 'Piyush Chawla'] },
    { name: 'Royal Challengers Bengaluru', color: [0.72, 0.10, 0.08], players: ['Virat Kohli', 'Faf du Plessis', 'Rajat Patidar', 'Glenn Maxwell', 'Mohammed Siraj', 'Dinesh Karthik', 'Cameron Green', 'Yash Dayal'] },
    { name: 'Kolkata Knight Riders', color: [0.37, 0.16, 0.55], players: ['Shreyas Iyer', 'Rinku Singh', 'Andre Russell', 'Sunil Narine', 'Varun Chakravarthy', 'Venkatesh Iyer', 'Phil Salt', 'Harshit Rana'] },
    { name: 'Rajasthan Royals', color: [0.76, 0.20, 0.48], players: ['Sanju Samson', 'Yashasvi Jaiswal', 'Jos Buttler', 'Riyan Parag', 'Trent Boult', 'Yuzvendra Chahal', 'Ravichandran Ashwin', 'Shimron Hetmyer'] },
    { name: 'Sunrisers Hyderabad', color: [0.89, 0.29, 0.08], players: ['Pat Cummins', 'Travis Head', 'Abhishek Sharma', 'Heinrich Klaasen', 'Bhuvneshwar Kumar', 'Aiden Markram', 'T Natarajan', 'Washington Sundar'] },
    { name: 'Delhi Capitals', color: [0.10, 0.31, 0.66], players: ['Rishabh Pant', 'David Warner', 'Axar Patel', 'Kuldeep Yadav', 'Prithvi Shaw', 'Anrich Nortje', 'Mitchell Marsh', 'Ishant Sharma'] },
    { name: 'Punjab Kings', color: [0.76, 0.12, 0.16], players: ['Shikhar Dhawan', 'Liam Livingstone', 'Arshdeep Singh', 'Sam Curran', 'Jitesh Sharma', 'Kagiso Rabada', 'Rahul Chahar', 'Jonny Bairstow'] },
    { name: 'Gujarat Titans', color: [0.10, 0.26, 0.51], players: ['Shubman Gill', 'Rashid Khan', 'Sai Sudharsan', 'David Miller', 'Mohammed Shami', 'Rahul Tewatia', 'Wriddhiman Saha', 'Mohit Sharma'] },
    { name: 'Lucknow Super Giants', color: [0.11, 0.50, 0.72], players: ['KL Rahul', 'Nicholas Pooran', 'Marcus Stoinis', 'Ravi Bishnoi', 'Quinton de Kock', 'Krunal Pandya', 'Ayush Badoni', 'Mohsin Khan'] }
]);

export function getTeam(name) {
    return GAME_TEAMS.find((team) => team.name === name) || GAME_TEAMS[0];
}
