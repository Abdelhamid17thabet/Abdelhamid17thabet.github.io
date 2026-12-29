/* This is the only file you need to edit. Change the text between the quotes, save, and refresh the page.
   Keep the quotes and the comma at the end of each line. If the page shows a warning, a quote or comma is missing.
   To write an apostrophe inside 'single quotes', use "double quotes" around the text instead: "I'm an engineer". */

const SITE = {
  board: 'green',            // the colour of the board: 'green', 'blue', 'red', 'purple' or 'black'

  name: 'Abdelhamid Thabet',
  role: 'Automation and Embedded Engineer',
  line: 'Mechatronics graduate who programs PLCs, sets up motor drives and builds embedded control systems.',
  note: '',

  about: [
    "I am a mechatronics graduate of the German University in Cairo, focused on industrial automation and embedded systems. I wrote the ladder logic for 8 simulated production lines on Siemens S7-1200, and tested lab programs on physical Siemens, Allen-Bradley and Schneider PLCs.",
    "I also supported PLC production line maintenance during an internship at a pharmaceutical factory, and worked on embedded control software as a trainee at Valeo. I am open to any engineering role. My first choices are embedded, automation and control engineering.",
  ],
  photo: '',                 // optional: put a picture in the media folder and write 'media/me.jpg'

  /* One block per project, from { to }, with a comma after it. Leave out any line you do not need, except the name.
     group    = the section it belongs to. Sections appear in the order in which they are first used here.
     short    = the line on the chip. about = the longer text in the datasheet. points = the bullets under "How it works".
     diagrams = wide pictures under the text: { image: 'media/x.png', text: 'caption' }.
     videos   = more videos or photos under the text: { video: 'media/x.mp4', image: 'media/x.jpg', text: 'caption' }.
                Leave out video to show only the photo.
     featured: true = puts the project in the Featured row at the top of its section.
     check: true = shows a "To confirm" sticker, and stops the build until you delete it.
     screen   = the little picture on the chip. Choose one of:
                'turntable' 'batching' 'bottles' 'lift' 'heights' 'colors' 'motor' 'drive' 'stamp'
                'follower' 'conveyor' 'sensor' 'arm' 'car' 'drone' 'scope' 'lights' 'code'
     In file names always use / and never \. Pictures must be jpg or png, videos mp4. */
  projects: [
    /* ---------- Automation, hardest first ---------- */
    {
      group: 'Automation',
      name: 'Turntable sorting line',
      featured: true,
      screen: 'turntable',
      short: 'Splits one flow of boxes evenly between two conveyors by using a rotating turntable.',
      about: 'A PLC program that loads each box onto a turntable, rotates it, and unloads it to one of two outgoing conveyors in turn.',
      points: [
        'Sensors: three turntable limit sensors (front, 0 and 90 degrees) and three diffuse sensors.',
        'Sequence: load box, turn to 90 degrees, unload to conveyor 2 or 3, return to 0 degrees and load the next box.',
        'Logic: an up counter alternates between 1 and 0 to run the turntable rollers forward or in reverse. Each unload starts only when the 90-degree limit is reached, and the exit sensors trigger the return.',
      ],
      facts: { 'My role': 'Wrote the PLC program. The 3D scene came from the course', 'Tested in': 'Factory I/O simulation', 'Year': '2026' },
      tags: ['Siemens S7-1200', 'TIA Portal V16', 'Ladder logic', 'Counter', 'Edge detection', 'Set/reset'],
      diagrams: [{ image: 'media/diagram-turntable-sorting.png', text: 'Block diagram of the PLC program' }],
    },
    {
      group: 'Automation',
      name: 'Two-station batching line',
      screen: 'batching',
      short: 'Builds a batch of two green and two blue parts by stopping the main belt at two loading stations.',
      about: 'The main belt stops at each station until sensors have counted two parts, and then moves on.',
      points: [
        'Sensors: six diffuse sensors for batch position and part counting, and a pusher front limit sensor.',
        'Sequence: stop the main belt at station 1, add two green parts, move to station 2, add two blue parts, then release.',
        'Logic: one counter per station restarts the main belt at a count of 2. The pusher fires only if a part is waiting, the batch is at station 2 and the count is below 2.',
      ],
      facts: { 'My role': 'Wrote the PLC program. The 3D scene came from the course', 'Tested in': 'Factory I/O simulation', 'Year': '2026' },
      tags: ['Siemens S7-1200', 'TIA Portal V16', 'Ladder logic', 'Two counters', 'Comparisons', 'Interlocks'],
      diagrams: [{ image: 'media/diagram-two-station-batching.png', text: 'Block diagram of the PLC program' }],
    },
    {
      group: 'Automation',
      name: 'Bottle filling line',
      screen: 'bottles',
      short: 'Fills bottles one at a time from a tank, counts them, and refills the tank after every 10 bottles.',
      about: 'A timed sequence that fills a tank, brings each bottle into position, discharges into it and keeps count.',
      points: [
        'Sensors and actuators: one diffuse sensor for bottle position, a fill valve, a discharge valve and a conveyor.',
        'Sequence: fill tank (20 s), move bottle, discharge (1 s), count bottle, then repeat.',
        'Logic: memory bits hold each state, and the timers trigger the change to the next one. At 10 bottles the counter resets and the tank refills. Stop works from any state.',
      ],
      facts: { 'My role': 'Wrote the PLC program. The 3D scene came from the course', 'Tested in': 'Factory I/O simulation', 'Year': '2026' },
      tags: ['Siemens S7-1200', 'TIA Portal V16', 'Ladder logic', 'On-delay timers', 'Counter', 'Memory bits'],
      diagrams: [{ image: 'media/diagram-bottle-filling.png', text: 'Block diagram of the PLC program' }],
    },
    {
      group: 'Automation',
      name: 'Elevator transfer line',
      screen: 'lift',
      short: 'Lifts items from a lower conveyor to an upper conveyor, then returns for the next item.',
      about: 'The program checks that the elevator is level with a conveyor before any item moves on or off.',
      points: [
        'Sensors: inductive sensors at the lower and upper levels, and left and right limit sensors for item position.',
        'Sequence: load at the lower level, raise, unload to the upper conveyor, then lower for the next item.',
        'Logic: rising edges on the limit sensors start the up and down movements, which are held in separate latches. The inductive sensors confirm the level before items are transferred.',
      ],
      facts: { 'My role': 'Wrote the PLC program. The 3D scene came from the course', 'Tested in': 'Factory I/O simulation', 'Year': '2026' },
      tags: ['Siemens S7-1200', 'TIA Portal V16', 'Ladder logic', 'Edge detection', 'Latches', 'Inductive sensors'],
      diagrams: [{ image: 'media/diagram-elevator-transfer.png', text: 'Block diagram of the PLC program' }],
    },
    {
      group: 'Automation',
      name: 'Height sorting lines (2)',
      screen: 'heights',
      short: 'Measure the height of each part on a moving belt and push the selected size off the line.',
      about: 'Two versions of the same task. One always pushes off the small parts. The other has a selector switch for the operator.',
      points: [
        'Sensors: low and high diffuse sensors to classify part height, and front and back limit sensors on the pusher.',
        'Logic: part height is stored in a memory bit, and the pusher fires once the part clears the sensor. The belt is held until the pusher is back home.',
        'Modes: on one line, a selector switch chooses push all, tall only or small only.',
      ],
      facts: { 'My role': 'Wrote the PLC programs. The 3D scenes came from the course', 'Tested in': 'Factory I/O simulation', 'Year': '2026' },
      tags: ['Siemens S7-1200', 'TIA Portal V16', 'Ladder logic', 'Memory bits', 'Interlocks', 'Selector switch'],
      diagrams: [
        { image: 'media/diagram-height-sorting-modes.png', text: 'Line with the selector switch' },
        { image: 'media/diagram-height-sorting.png', text: 'Line that pushes off small parts' },
      ],
    },
    {
      group: 'Automation',
      name: 'Color and pusher sorting (2)',
      screen: 'colors',
      short: 'Move selected parts to side conveyors: one line sorts by color, the other pushes off detected parts.',
      points: [
        'Color line: two vision sensors trigger separate pushers for green and blue parts. Other parts continue to the end.',
        'Pusher line: a diffuse sensor latches each part, and the pusher fires when the part clears the sensor.',
        'On both lines, front limit sensors return the pushers.',
      ],
      facts: { 'My role': 'Wrote the PLC programs. The 3D scenes came from the course', 'Tested in': 'Factory I/O simulation', 'Year': '2026' },
      tags: ['Siemens S7-1200', 'TIA Portal V16', 'Ladder logic', 'Vision sensors', 'Diffuse sensors', 'Latches'],
      diagrams: [
        { image: 'media/diagram-color-sorting.png', text: 'Color sorting line' },
        { image: 'media/diagram-pusher-sorting.png', text: 'Pusher sorting line' },
      ],
    },
    {
      group: 'Automation',
      name: 'Motor drive (VFD) tasks',
      screen: 'drive',
      short: 'Drive setup and control wiring for conveyor, fan and pump motors on three drive brands.',
      about: 'Parameter setup and control wiring for variable frequency drives, completed as course tasks in simulation and on physical drives.',
      points: [
        'PLC-controlled drive (LS M100): PLC outputs select direction and speed to step a motor through 10, 30 and 50 Hz forward, then back down in reverse, changing every 5 s.',
        'Six-speed motor (Yaskawa J1000): three digital inputs select speeds from 5 to 50 Hz, with a 6 s acceleration ramp, a 10 s deceleration ramp, a 3 s fast stop and reverse disabled.',
        'Conveyor protection: an NPN inductive sensor triggers a 3 s fast stop when it detects metal in wood before the saw (Yaskawa). A forward/reverse conveyor trips on a normally closed emergency stop (Delta).',
        'Analog speed control: gain and bias scale a 0-10 V sensor signal, so that a fan starts above 20 degrees C and speeds up with temperature, and a pump slows down as its tank fills.',
      ],
      facts: { 'My role': 'Did the tasks myself', 'Tested in': 'Simulation and on physical drives', 'Year': '2026' },
      tags: ['Yaskawa J1000', 'Delta VFD-M', 'LS M100', 'Multi-step speed', '0-10 V scaling', 'NPN/PNP wiring'],
    },
    {
      group: 'Automation',
      name: 'Pneumatic stamping machine',
      featured: true,
      screen: 'stamp',
      short: 'A three-cylinder machine that detects object color and selects one of two stamps.',
      about: 'A university machine controlled by relay logic only, without a PLC. A sensor detects the box type, one cylinder moves the stamp holder, and the chosen stamp comes down.',
      points: [
        'Designed and built in a team of two.',
        'The sequence runs in relay logic, and was validated in FluidSIM before building.',
        'Color and infrared sensors connect to a wired panel of relays, terminal blocks and push buttons.',
      ],
      facts: { 'My role': 'Team of two. We worked on every part together', 'Status': 'Built and demonstrated', 'Year': '2023' },
      tags: ['Electro-pneumatics', 'Relay logic', 'FluidSIM', 'SolidWorks'],
      image: 'media/stamping-machine.jpg',
      video: 'media/stamping-machine.mp4',
    },
    {
      group: 'Automation',
      name: 'Automated guided vehicle (thesis)',
      featured: true,
      screen: 'follower',
      short: 'A vehicle that follows a marked path, stops at loading points and returns home.',
      about: 'My bachelor thesis covers the navigation and perception module. A downward camera reads ArUco markers on the floor, a Raspberry Pi calculates the position error, and an Arduino Uno corrects the motors.',
      points: [
        'Traced wrong steering commands to lost sign data between the vision and motor controllers, and fixed it with a new message encoding.',
        'Compared ultrasonic and infrared sensors and chose an infrared sensor for simpler, reliable stopping at about 20 cm.',
        'Tested on a straight path, a path with turns, and a longer path with loading stops and a home point.',
      ],
      facts: { 'My role': 'Navigation and perception module', 'Status': 'BSc thesis, tested in the lab', 'Year': '2024' },
      tags: ['Python', 'OpenCV', 'Raspberry Pi 3B', 'Arduino Uno', 'MPU6050 IMU', 'Infrared sensor'],
      image: 'media/agv.jpg',
      video: 'media/agv.mp4',
      videos: [
        { video: 'media/agv-route.mp4', image: 'media/agv-route.jpg', text: 'Second route test' },
        { video: 'media/agv-obstacle.mp4', image: 'media/agv-obstacle.jpg', text: 'Distance sensor test' },
      ],
    },

    /* ---------- Embedded ---------- */
    {
      group: 'Embedded',
      name: 'Door locker security system',
      featured: true,
      screen: 'lights',
      short: 'A password-protected door built from two ATmega32 microcontrollers that talk over UART.',
      about: 'One microcontroller handles the keypad and display. The other checks the password and drives the door motor and buzzer.',
      points: [
        'The user enters a 5-digit password twice to set it, and it is stored in an external EEPROM over I2C.',
        'A correct password unlocks the door for 15 s, holds it for 3 s, then locks it again. A timer interrupt keeps the time.',
        'Three wrong passwords turn on the buzzer and show an error message for about one minute.',
      ],
      facts: { 'My role': 'Made alone: application code, motor, buzzer and timer drivers. The other drivers came from the course', 'Status': 'Course project, tested on real hardware', 'Year': '2024' },
      tags: ['C', 'ATmega32', 'UART', 'I2C EEPROM', 'Timer interrupts', 'LCD and keypad'],
    },
    {
      group: 'Embedded',
      name: 'Cruise control car',
      screen: 'car',
      short: 'A model car that holds the speed you send it over Bluetooth.',
      about: 'An Arduino measures the wheel speed with an encoder and corrects the motor power to hold the target speed.',
      points: [
        'The target speed arrives over Bluetooth from a phone.',
        'FreeRTOS runs the speed control and the Bluetooth reception as separate tasks.',
        'An encoder interrupt counts pulses to measure speed in revolutions per second, shown on an LCD.',
      ],
      facts: { 'My role': 'Development, in a team of three', 'Status': 'Course project', 'Year': '2023' },
      tags: ['Arduino', 'C++', 'FreeRTOS', 'PI control', 'Encoder', 'Bluetooth'],
      image: 'media/cruise-control.jpg',
      video: 'media/cruise-control.mp4',
      videos: [{ image: 'media/cruise-control-car.jpg', text: 'The car' }],
    },
    {
      group: 'Embedded',
      name: 'Marker-following car',
      featured: true,
      screen: 'marker',
      short: 'A small car that sees an ArUco marker through a camera and steers after it.',
      about: 'The vision program finds the marker in each camera frame and sends its distance from the image center to an Arduino, which steers by changing the left and right motor speeds.',
      points: [
        'OpenCV detects the marker and calculates how far it is from the center of the image.',
        'The error goes to the Arduino over a serial link.',
        'A proportional controller sets the speed of each side, within fixed limits.',
      ],
      facts: { 'My role': 'Team project', 'Status': 'Course project', 'Year': '2025' },
      tags: ['Python', 'OpenCV', 'Raspberry Pi', 'Arduino Uno', 'P control', 'Serial'],
      image: 'media/vision-car.jpg',
      video: 'media/vision-car.mp4',
      videos: [{ video: 'media/vision-marker.mp4', image: 'media/vision-marker.jpg', text: 'What the camera sees: marker, error and radius' }],
    },
    {
      group: 'Embedded',
      name: '4-axis robotic arm',
      screen: 'arm',
      short: 'A 3D-printed robotic arm that pierces a part held by a second robot.',
      about: 'MATLAB calculates the joint angles needed to reach a point, plans a smooth movement and sends the angles to an Arduino that drives four servo motors.',
      points: [
        'Inverse kinematics solved with the Newton-Raphson method.',
        'Cubic trajectories start and stop each joint at zero speed.',
        'The movement was also simulated in Simscape and CoppeliaSim.',
        'Two robots share the job: the other one places the part, and this arm pierces it.',
      ],
      facts: { 'My role': 'Team project, shared work', 'Status': 'Course project', 'Year': '2024' },
      tags: ['MATLAB', 'Simscape', 'CoppeliaSim', 'Arduino', 'Servo motors'],
      image: 'media/robotic-arm.jpg',
      video: 'media/robotic-arm.mp4',
      videos: [
        { video: 'media/arm-two-robots.mp4', image: 'media/arm-two-robots.jpg', text: 'Working with a second robot' },
        { video: 'media/arm-simulation.mp4', image: 'media/arm-simulation.jpg', text: 'Simulation in CoppeliaSim' },
      ],
    },
  ],

  /* Up to about six skills in a group. Add or remove groups as you like. */
  skills: {
    'PLC and HMI': ['Siemens S7-1200', 'TIA Portal V16', 'Ladder logic (LAD)', 'Function blocks (FBD)', 'WinCC HMI', 'Allen-Bradley, Schneider (labs)'],
    'Drives and electrical': ['Yaskawa, Delta and LS drives', 'V/f control and ramps', '0-10 V analog scaling', 'Relays and contactors', 'Star-delta starting', 'Electro-pneumatics'],
    'Embedded': ['C and Embedded C', 'Python and OpenCV', 'Arduino, Raspberry Pi', 'PID control', 'VectorCAST, Klocwork', 'Git'],
    'Simulation and design': ['Factory I/O', 'S7-PLCSIM', 'FluidSIM', 'CADe_SIMU', 'SolidWorks, Fusion 360', 'MATLAB, Simulink'],
  },

  /* Certificates and courses. did and learned are the lists people see when they press one.
     length, about, image, pdf and link are optional. */
  certificates: [
    {
      name: 'Basic Control Diploma',
      by: 'HA for Industrial Automation', year: 'March to June 2026',
      about: 'PLC programming, classic control and motor drives.',
      did: [
        'Wrote the ladder logic for 8 simulated production lines on Siemens S7-1200, and tested them in Factory I/O.',
        'Wrote 8 PLC lab programs and tested them on physical Siemens, Allen-Bradley and Schneider PLCs.',
        'Drew relay control circuits in CADe_SIMU, such as star-delta starting, forward/reverse and timed motor sequences.',
        'Set up Yaskawa, Delta and LS motor drives, in simulation and on physical drives.',
      ],
      learned: [
        'PLC programming in TIA Portal: timers, counters, latches and interlocks.',
        'Relay and contactor control, and phase-sequence protection.',
        'Drive setup: V/f control, ramps, multi-step speeds, and 0-10 V speed control.',
      ],
    },
    {
      name: 'Embedded Systems Essentials Course',
      image: 'certificate-siemens-embedded.webp',
      by: 'Siemens Digital Industries Software', year: 'July to September 2025',
      about: 'An intensive program in embedded system design and development.',
      did: ['Completed the program and received its Certificate of Achievement.'],
      learned: [
        'Embedded architecture: microcontrollers, memory and toolchains.',
        'Real-time operating systems, bootloaders and CAN communication.',
        'Introduction to AUTOSAR, system security, and hardware-software integration.',
        'Agile development and functional safety for embedded applications.',
      ],
    },
    {
      name: 'AUTOSAR Software Design Course',
      image: 'certificate-edges-autosar.webp',
      by: 'Edges For Training', year: 'October 2024', length: '4 weeks',
      about: 'The software standard used in car electronics.',
      did: ['Worked with the course Port and Dio drivers on a TM4C123 (ARM Cortex-M4) board.'],
      learned: [
        'The layers of AUTOSAR software and how device drivers fit into them.',
        'MISRA C rules for safer code.',
        'CAN and LIN, the networks that connect the controllers in a car.',
      ],
    },
    {
      name: 'ARM Architecture Course',
      image: 'certificate-edges-arm.webp',
      by: 'Edges For Training', year: 'August 2024', length: '4 weeks',
      about: 'How ARM Cortex-M microcontrollers work inside.',
      did: ['Worked with GPIO, the SysTick timer and interrupts on the TM4C123 microcontroller.'],
      learned: [
        'Cortex-M architecture and interrupt handling with the NVIC.',
        'System and fault exceptions.',
        'Memory protection (MPU) and clock setup (PLL).',
      ],
    },
    {
      name: 'Standard Embedded Systems Diploma',
      image: 'certificate-edges-standard.webp',
      by: 'Edges For Training', year: 'August 2024', length: '14 weeks',
      about: 'Embedded C from the basics to complete projects on AVR microcontrollers.',
      did: [
        'Built a door locker security system with two ATmega32 microcontrollers.',
        'Built a fan speed controller.',
      ],
      learned: [
        'C programming and data structures: linked lists, stacks and queues.',
        'Drivers for AVR microcontrollers, such as GPIO, ADC and UART.',
        'Real-time operating systems and software engineering basics.',
      ],
    },
    {
      name: 'Injection Molding Simulation Course',
      image: 'certificate-guc-injection-molding.webp',
      by: 'German University in Cairo', year: 'August to September 2024',
      about: 'Simulating and improving plastic parts in Fusion 360.',
      did: [
        'Simulated injection molding cycles, and analyzed filling and warpage to find problems before production.',
        'Programmed the milling of spoon, mouse and bowl molds with Inventor CAM and Fusion 360, and generated the G-code.',
      ],
      learned: [
        'Plastic materials and the design limits of plastic parts.',
        'How process settings change the quality of a part.',
        'Generative design, and improving a design by simulating it again.',
      ],
    },
    {
      name: 'Project Initiation: Starting a Successful Project',
      image: 'certificate-google-project-initiation.webp',
      by: 'Google, on Coursera', year: 'September 2025',
      about: 'How to set up a project before the work starts.',
      did: ['Completed the online course.'],
      learned: ['Setting measurable goals, deliverables and success criteria.', 'Managing scope, and weighing the benefits and costs of a project.', 'Project charters, stakeholder analysis and RACI charts.'],
      link: 'https://coursera.org/verify/TWV7UU7KXQHM',
    },
    {
      name: 'Foundations of Project Management',
      image: 'certificate-google-project-foundations.webp',
      by: 'Google, on Coursera', year: 'September 2025',
      about: 'What project managers do and how projects run from start to finish.',
      did: ['Completed the online course.'],
      learned: ['Project management roles, skills and responsibilities.', 'The project life cycle and the main project management methods.', 'How organizational structure and culture affect a project.'],
      link: 'https://coursera.org/verify/94FN8HTSCD56',
    },
  ],

  /* An empty one is not shown. cv is a PDF in the media folder. */
  contact: {
    text: 'Open to any engineering role. First choices: embedded, automation and control.',
    email: 'abdelhamid17thabet@gmail.com',
    phone: '+20 106 626 8217',
    linkedin: 'https://www.linkedin.com/in/abdelhamid-thabet/',
    github: 'https://github.com/Abdelhamid17thabet',
    cv: 'Abdelhamid_Thabet_Industrial_Automation_CV.pdf',
  },
};
