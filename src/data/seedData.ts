import { DueMateStore } from '../types/duemate';

function hoursFromNow(hours: number): string {
  const d = new Date();
  d.setMinutes(0, 0, 0);
  d.setTime(d.getTime() + hours * 60 * 60 * 1000);
  return d.toISOString();
}

function todayAtHour(hour: number, minute = 0): string {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  if (d.getTime() < Date.now()) {
    d.setHours(23, 59, 0, 0);
  }
  return d.toISOString();
}

function daysFromNowAt(days: number, hour = 23, minute = 59): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export function createInitialSeedStore(): DueMateStore {
  return {
    departments: [
      { id: 'dept-cs', departmentName: 'Computer Science & Engineering', code: 'CSE' },
      { id: 'dept-ec', departmentName: 'Electronics & Communication', code: 'ECE' },
      { id: 'dept-ba', departmentName: 'Business & Management', code: 'MBA' },
    ],
    classes: [
      { id: 'cls-cs301', className: 'CSE-3A', semester: 'Semester 5', departmentId: 'dept-cs' },
      { id: 'cls-cs201', className: 'CSE-2B', semester: 'Semester 3', departmentId: 'dept-cs' },
      { id: 'cls-ec401', className: 'ECE-4A', semester: 'Semester 7', departmentId: 'dept-ec' },
    ],
    users: [
      {
        id: 'usr-stu-1',
        name: 'Siddharth Gaikwad',
        email: 'siddharth.g@college.edu',
        role: 'student',
        departmentId: 'dept-cs',
        active: true,
      },
      {
        id: 'usr-stu-2',
        name: 'Meera Nair',
        email: 'meera.nair@college.edu',
        role: 'student',
        departmentId: 'dept-cs',
        active: true,
      },
      {
        id: 'usr-stu-3',
        name: 'Rohan Deshmukh',
        email: 'rohan.d@college.edu',
        role: 'student',
        departmentId: 'dept-cs',
        active: true,
      },
      {
        id: 'usr-stu-4',
        name: 'Ananya Verma',
        email: 'ananya.v@college.edu',
        role: 'student',
        departmentId: 'dept-cs',
        active: true,
      },
      {
        id: 'usr-stu-5',
        name: 'Kabir Joshi',
        email: 'kabir.j@college.edu',
        role: 'student',
        departmentId: 'dept-cs',
        active: true,
      },
      {
        id: 'usr-stu-6',
        name: 'Sneha Patil',
        email: 'sneha.p@college.edu',
        role: 'student',
        departmentId: 'dept-cs',
        active: true,
      },
      {
        id: 'usr-stu-7',
        name: 'Vikram Iyer',
        email: 'vikram.i@college.edu',
        role: 'student',
        departmentId: 'dept-cs',
        active: true,
      },
      {
        id: 'usr-stu-8',
        name: 'Diya Menon',
        email: 'diya.m@college.edu',
        role: 'student',
        departmentId: 'dept-ec',
        active: true,
      },
      {
        id: 'usr-stf-1',
        name: 'Prof. Arvind Kulkarni',
        email: 'arvind.k@college.edu',
        role: 'staff',
        departmentId: 'dept-cs',
        active: true,
      },
      {
        id: 'usr-stf-2',
        name: 'Dr. Kavita Sharma',
        email: 'kavita.sharma@college.edu',
        role: 'staff',
        departmentId: 'dept-cs',
        active: true,
      },
      {
        id: 'usr-stf-3',
        name: 'Prof. Arjun Malhotra',
        email: 'arjun.m@college.edu',
        role: 'staff',
        departmentId: 'dept-ec',
        active: true,
      },
      {
        id: 'usr-adm-1',
        name: 'Neha Deshpande',
        email: 'admin@college.edu',
        role: 'admin',
        departmentId: 'dept-cs',
        active: true,
      },
    ],
    subjects: [
      {
        id: 'sub-dbms',
        subjectName: 'Database Management Systems',
        subjectCode: 'CS301',
        classId: 'cls-cs301',
        staffId: 'usr-stf-1',
      },
      {
        id: 'sub-os',
        subjectName: 'Operating Systems',
        subjectCode: 'CS302',
        classId: 'cls-cs301',
        staffId: 'usr-stf-2',
      },
      {
        id: 'sub-cn',
        subjectName: 'Computer Networks',
        subjectCode: 'CS304',
        classId: 'cls-cs301',
        staffId: 'usr-stf-1',
      },
      {
        id: 'sub-se',
        subjectName: 'Software Engineering',
        subjectCode: 'CS305',
        classId: 'cls-cs301',
        staffId: 'usr-stf-2',
      },
      {
        id: 'sub-dsa',
        subjectName: 'Data Structures & Algorithms',
        subjectCode: 'CS201',
        classId: 'cls-cs201',
        staffId: 'usr-stf-1',
      },
      {
        id: 'sub-vlsi',
        subjectName: 'VLSI Design Systems',
        subjectCode: 'EC401',
        classId: 'cls-ec401',
        staffId: 'usr-stf-3',
      },
    ],
    enrollments: [
      { studentId: 'usr-stu-1', classId: 'cls-cs301' },
      { studentId: 'usr-stu-2', classId: 'cls-cs301' },
      { studentId: 'usr-stu-3', classId: 'cls-cs301' },
      { studentId: 'usr-stu-4', classId: 'cls-cs301' },
      { studentId: 'usr-stu-5', classId: 'cls-cs301' },
      { studentId: 'usr-stu-6', classId: 'cls-cs301' },
      { studentId: 'usr-stu-7', classId: 'cls-cs201' },
      { studentId: 'usr-stu-8', classId: 'cls-ec401' },
    ],
    assignments: [
      {
        id: 'asg-1',
        title: 'Relational Schema & BCNF Normalization Lab',
        description:
          'Design a normalized PostgreSQL schema (up to BCNF) for a university library system. Include entity-relationship diagrams, primary/foreign key constraints, and sample SQL DDL queries.',
        additionalInstructions: 'Ensure all tables have explicit foreign key ON DELETE clauses.',
        subjectId: 'sub-dbms',
        staffId: 'usr-stf-1',
        dueAt: daysFromNowAt(-1, 18, 0),
        createdAt: daysFromNowAt(-7, 10, 0),
        attachmentName: 'DBMS_Lab3_Normalization_Spec.pdf',
        publishState: 'published',
      },
      {
        id: 'asg-2',
        title: 'TCP Congestion Control Packet Analysis',
        description:
          'Analyze the provided Wireshark capture trace and document slow start, congestion avoidance, and fast retransmit intervals across 30 seconds of traffic.',
        additionalInstructions: 'Highlight exact RTT spikes in your summary table.',
        subjectId: 'sub-cn',
        staffId: 'usr-stf-1',
        dueAt: todayAtHour(23, 59),
        createdAt: daysFromNowAt(-5, 9, 30),
        attachmentName: 'trace_capture_04.pcapng',
        publishState: 'published',
      },
      {
        id: 'asg-3',
        title: 'CPU Scheduling Simulator (SJF & Round Robin)',
        description:
          'Implement non-preemptive SJF and Round Robin scheduling algorithms (quantum = 4ms) and plot average turnaround and waiting times across 5 workload profiles.',
        subjectId: 'sub-os',
        staffId: 'usr-stf-2',
        dueAt: daysFromNowAt(2, 17, 0),
        createdAt: daysFromNowAt(-4, 14, 0),
        attachmentName: 'OS_Scheduler_Starter.zip',
        publishState: 'published',
      },
      {
        id: 'asg-4',
        title: 'REST API Specification & Role Access Matrix',
        description:
          'Draft a complete OpenAPI-style endpoint specification and RBAC permission matrix covering student, staff, and administrator roles.',
        subjectId: 'sub-se',
        staffId: 'usr-stf-2',
        dueAt: daysFromNowAt(5, 23, 59),
        createdAt: daysFromNowAt(-3, 11, 15),
        attachmentName: 'RBAC_Template.docx',
        publishState: 'published',
      },
      {
        id: 'asg-5',
        title: 'Query Execution Plan & Index Tuning Report',
        description:
          'Compare sequential scans versus composite B-tree index performance using EXPLAIN ANALYZE on a 100k-row student progress table.',
        subjectId: 'sub-dbms',
        staffId: 'usr-stf-1',
        dueAt: daysFromNowAt(8, 18, 0),
        createdAt: daysFromNowAt(-1, 16, 0),
        attachmentName: 'Index_Benchmark_Dataset.sql',
        publishState: 'published',
      },
      {
        id: 'asg-6',
        title: 'Semaphore & Producer-Consumer Deadlock Proof',
        description:
          'Solve the bounded-buffer synchronization problem using POSIX mutexes and counting semaphores, verifying zero race conditions under stress testing.',
        subjectId: 'sub-os',
        staffId: 'usr-stf-2',
        dueAt: daysFromNowAt(-3, 23, 59),
        createdAt: daysFromNowAt(-10, 9, 0),
        attachmentName: 'Sync_Lab2_Guide.pdf',
        publishState: 'published',
      },
      {
        id: 'asg-7',
        title: 'Balanced AVL & Red-Black Tree Rotations',
        description:
          'Implement insertion and deletion balancing routines for AVL trees and verify height invariants across 1,000 randomized operations.',
        subjectId: 'sub-dsa',
        staffId: 'usr-stf-1',
        dueAt: daysFromNowAt(3, 20, 0),
        createdAt: daysFromNowAt(-2, 12, 0),
        attachmentName: 'AVL_Test_Suite.py',
        publishState: 'published',
      },
      {
        id: 'asg-8',
        title: 'Distributed Consensus & Raft Log Replication',
        description:
          'Prepare a technical walkthrough covering leader election timeouts and log commitment safety guarantees.',
        subjectId: 'sub-cn',
        staffId: 'usr-stf-1',
        dueAt: daysFromNowAt(12, 18, 0),
        createdAt: daysFromNowAt(0, 8, 30),
        publishState: 'draft',
      },
    ],
    assignmentTargets: [
      { assignmentId: 'asg-1', classId: 'cls-cs301' },
      { assignmentId: 'asg-2', classId: 'cls-cs301' },
      { assignmentId: 'asg-3', classId: 'cls-cs301' },
      { assignmentId: 'asg-4', classId: 'cls-cs301' },
      { assignmentId: 'asg-5', classId: 'cls-cs301' },
      { assignmentId: 'asg-6', classId: 'cls-cs301' },
      { assignmentId: 'asg-7', classId: 'cls-cs201' },
      { assignmentId: 'asg-8', classId: 'cls-cs301' },
    ],
    assignmentProgress: [
      { assignmentId: 'asg-1', studentId: 'usr-stu-1', status: 'pending', completedAt: null },
      { assignmentId: 'asg-1', studentId: 'usr-stu-2', status: 'completed', completedAt: hoursFromNow(-30) },
      { assignmentId: 'asg-1', studentId: 'usr-stu-3', status: 'completed', completedAt: hoursFromNow(-28) },
      { assignmentId: 'asg-1', studentId: 'usr-stu-4', status: 'completed', completedAt: hoursFromNow(-26) },
      { assignmentId: 'asg-1', studentId: 'usr-stu-5', status: 'pending', completedAt: null },
      { assignmentId: 'asg-1', studentId: 'usr-stu-6', status: 'completed', completedAt: hoursFromNow(-25) },

      { assignmentId: 'asg-2', studentId: 'usr-stu-1', status: 'pending', completedAt: null },
      { assignmentId: 'asg-2', studentId: 'usr-stu-2', status: 'completed', completedAt: hoursFromNow(-6) },
      { assignmentId: 'asg-2', studentId: 'usr-stu-3', status: 'pending', completedAt: null },
      { assignmentId: 'asg-2', studentId: 'usr-stu-4', status: 'completed', completedAt: hoursFromNow(-4) },
      { assignmentId: 'asg-2', studentId: 'usr-stu-5', status: 'pending', completedAt: null },
      { assignmentId: 'asg-2', studentId: 'usr-stu-6', status: 'completed', completedAt: hoursFromNow(-2) },

      { assignmentId: 'asg-3', studentId: 'usr-stu-1', status: 'pending', completedAt: null },
      { assignmentId: 'asg-3', studentId: 'usr-stu-2', status: 'completed', completedAt: hoursFromNow(-12) },
      { assignmentId: 'asg-3', studentId: 'usr-stu-3', status: 'pending', completedAt: null },
      { assignmentId: 'asg-3', studentId: 'usr-stu-4', status: 'pending', completedAt: null },
      { assignmentId: 'asg-3', studentId: 'usr-stu-5', status: 'completed', completedAt: hoursFromNow(-8) },
      { assignmentId: 'asg-3', studentId: 'usr-stu-6', status: 'pending', completedAt: null },

      { assignmentId: 'asg-4', studentId: 'usr-stu-1', status: 'completed', completedAt: hoursFromNow(-18) },
      { assignmentId: 'asg-4', studentId: 'usr-stu-2', status: 'pending', completedAt: null },
      { assignmentId: 'asg-4', studentId: 'usr-stu-3', status: 'pending', completedAt: null },
      { assignmentId: 'asg-4', studentId: 'usr-stu-4', status: 'completed', completedAt: hoursFromNow(-10) },
      { assignmentId: 'asg-4', studentId: 'usr-stu-5', status: 'pending', completedAt: null },
      { assignmentId: 'asg-4', studentId: 'usr-stu-6', status: 'pending', completedAt: null },

      { assignmentId: 'asg-5', studentId: 'usr-stu-1', status: 'pending', completedAt: null },
      { assignmentId: 'asg-5', studentId: 'usr-stu-2', status: 'pending', completedAt: null },
      { assignmentId: 'asg-5', studentId: 'usr-stu-3', status: 'pending', completedAt: null },
      { assignmentId: 'asg-5', studentId: 'usr-stu-4', status: 'pending', completedAt: null },
      { assignmentId: 'asg-5', studentId: 'usr-stu-5', status: 'pending', completedAt: null },
      { assignmentId: 'asg-5', studentId: 'usr-stu-6', status: 'pending', completedAt: null },

      { assignmentId: 'asg-6', studentId: 'usr-stu-1', status: 'completed', completedAt: hoursFromNow(-80) },
      { assignmentId: 'asg-6', studentId: 'usr-stu-2', status: 'completed', completedAt: hoursFromNow(-76) },
      { assignmentId: 'asg-6', studentId: 'usr-stu-3', status: 'completed', completedAt: hoursFromNow(-74) },
      { assignmentId: 'asg-6', studentId: 'usr-stu-4', status: 'completed', completedAt: hoursFromNow(-72) },
      { assignmentId: 'asg-6', studentId: 'usr-stu-5', status: 'completed', completedAt: hoursFromNow(-73) },
      { assignmentId: 'asg-6', studentId: 'usr-stu-6', status: 'pending', completedAt: null },

      { assignmentId: 'asg-7', studentId: 'usr-stu-7', status: 'pending', completedAt: null },
    ],
    notifications: [
      {
        id: 'not-1',
        userId: 'usr-stu-1',
        assignmentId: 'asg-2',
        title: 'Assignment deadline approaching',
        message: 'TCP Congestion Control Packet Analysis (CS304) is due tonight at 11:59 PM.',
        type: 'approaching',
        createdAt: hoursFromNow(-2),
        readAt: null,
      },
      {
        id: 'not-2',
        userId: 'usr-stu-1',
        assignmentId: 'asg-5',
        title: 'New assignment published',
        message: 'Prof. Arvind Kulkarni published Query Execution Plan & Index Tuning Report for CSE-3A.',
        type: 'published',
        createdAt: hoursFromNow(-16),
        readAt: null,
      },
      {
        id: 'not-3',
        userId: 'usr-stu-1',
        assignmentId: 'asg-1',
        title: 'Assignment deadline passed',
        message: 'Relational Schema & BCNF Normalization Lab passed its due date. Mark completed once finished.',
        type: 'passed',
        createdAt: hoursFromNow(-12),
        readAt: hoursFromNow(-10),
      },
      {
        id: 'not-4',
        userId: 'usr-stu-1',
        assignmentId: 'asg-3',
        title: 'Assignment details updated',
        message: 'Dr. Kavita Sharma updated CPU Scheduling Simulator instructions with 5 workload profiles.',
        type: 'updated',
        createdAt: hoursFromNow(-24),
        readAt: hoursFromNow(-20),
      },
      {
        id: 'not-5',
        userId: 'usr-stf-1',
        assignmentId: 'asg-2',
        title: 'Assignment deadline approaching',
        message: '3 of 6 students in CSE-3A have completed TCP Congestion Control Packet Analysis.',
        type: 'approaching',
        createdAt: hoursFromNow(-2),
        readAt: null,
      },
    ],
  };
}
