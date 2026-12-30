// Replaces all classroom data with a clean set of sample data for demonstrations.
// Applications are kept. Refuses to run against anything but a local database.
// Usage: node seed-demo.js   (all staff/parent passwords: password123)
require('dotenv').config();
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const STORY_VIDEO = path.resolve(__dirname, '../../story_engine/output/rahims_story_1793201600.mp4');
const SAMPLE_VIDEO = path.resolve(__dirname, '../../docs/assets/video/rahims-story.mp4');
const STORY_TITLE = "Rahim's Family";
const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (n) => new Date(Date.now() - n * DAY);
const avatarFor = (name) => `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name)}`;
const usernameFor = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '_');

// Generic parents only (no real names): "Parent 1" ... "Parent 15", logins parent1 ... parent15.
// The mix covers 3-child, 2-child and 1-child families, siblings in the same class and across classes.
const FAMILIES = Object.fromEntries(
    Array.from({ length: 15 }, (_, i) => [`p${i + 1}`, [`Parent ${i + 1}`, `parent${i + 1}`]])
);
const PARENT_OF = {
    // three children, one in each class
    'K S Nauman Ahmed': 1, 'Bellamkonda Varshita': 1, 'Madiha': 1, 'Midhath Javeria': 14,
    'Shreyash G R': 2, 'Siri Chandana': 2, 'Srinivas Rao B': 2,
    'Gajula Ravikiran': 3, 'Md Afaaz': 3, 'Shraddha': 3,
    // two children
    'Hakeem Umme Kulsum': 4, 'Hafsa Afreen': 4,          // same class
    'Zeba Anjum': 5, 'Md Shoaib': 5,                     // different classes
    'Ayushman': 6, 'Sai Kiran': 6,
    'H M Sharan Kumar': 7, 'Nilofer Sultana': 7,
    'Sumera Asif': 8, 'Vishal Vibu': 8,                  // same class
    'Jayavardhana A': 9, 'Manjunath J K': 9,             // same class
    // one child
    'Ganesh': 10, 'Sanjana': 11, 'Ananya': 12, 'Sneha': 13, 'Hardik': 14, 'Hrishikesh S P': 15,
};
const ADMIN_NAME = 'School Admin';

// Scores line up with the class's assignments below; null = not done yet, left open for a live demo.
// family = key into FAMILIES, or null for no parent link.
const CLASSES = [
    {
        name: 'Kindergarten Sunflower',
        teacher: ['Dr. C N Shariff', 'teacher1'],
        assignments: [
            ['Colour and Animate Your Friend', 'color-filling', 12],
            ['Match the Colours', 'color-matcher', 9],
            ['Count the Friends', 'objects-counting', 6],
            ["Make Rahim's Family Story", 'story-studio', 4],
            ['Build the Number Train', 'number-sequencing', 2],
        ],
        students: [
            ['K S Nauman Ahmed', 'demo', [100, 90, 100, 100, null]],
            ['Bellamkonda Varshita', 'demo', [100, 100, 80, 100, null]],
            ['Gajula Ravikiran', null, [90, 80, 90, 100, null]],
            ['Hakeem Umme Kulsum', null, [100, 90, null, null, null]],
            ['Hafsa Afreen', null, [80, 100, 70, null, null]],
            ['Zeba Anjum', null, [90, 100, null, null, null]],
            ['Ayushman', null, [90, null, null, null, null]],
            ['Ganesh', null, [70, 80, null, null, null]],
            ['Sanjana', null, [100, 90, 90, null, null]],
        ],
    },
    {
        name: 'Kindergarten Rainbow',
        teacher: ['Mrs. G Chandrakala', 'teacher2'],
        assignments: [
            ['Find the Hidden Friend', 'shape-spotter', 11],
            ['Jigsaw Puzzle Time', 'puzzle-builder', 8],
            ['Count the Friends', 'objects-counting', 5],
            ["Make Rahim's Family Story", 'story-studio', 3],
            ['Match the Colours', 'color-matcher', 1],
        ],
        students: [
            ['Shreyash G R', null, [90, 100, 90, 100, null]],
            ['Siri Chandana', null, [100, 80, 100, 100, null]],
            ['Md Afaaz', null, [100, 100, 90, null, null]],
            ['Md Shoaib', null, [90, 90, 80, null, null]],
            ['H M Sharan Kumar', null, [80, 90, null, null, null]],
            ['Sumera Asif', null, [100, 90, null, null, null]],
            ['Vishal Vibu', null, [90, null, null, null, null]],
            ['Ananya', null, [90, 100, null, null, null]],
            ['Sneha', null, [100, 90, 80, null, null]],
        ],
    },
    {
        name: 'Grade 1 Starlight',
        teacher: ['Dr Phanindra Reddy', 'teacher3'],
        assignments: [
            ['Build the Number Train', 'number-sequencing', 10],
            ['Jigsaw Puzzle Time', 'puzzle-builder', 7],
            ['Find the Hidden Friend', 'shape-spotter', 5],
            ["Make Rahim's Family Story", 'story-studio', 3],
            ['Colour and Animate Your Friend', 'color-filling', 1],
        ],
        students: [
            ['Shraddha', null, [100, 90, 100, 100, null]],
            ['Srinivas Rao B', null, [90, 100, 80, null, null]],
            ['Midhath Javeria', null, [100, 80, 90, 100, null]],
            ['Sai Kiran', null, [80, 90, null, null, null]],
            ['Nilofer Sultana', null, [90, 100, 100, null, null]],
            ['Jayavardhana A', null, [70, 90, null, null, null]],
            ['Manjunath J K', null, [90, 80, null, null, null]],
            ['Hardik', null, [100, 90, 90, null, null]],
            ['Hrishikesh S P', null, [80, null, null, null, null]],
            ['Madiha', null, [100, 90, 90, null, null]],
        ],
    },
];

async function main() {
    const { hostname } = new URL(process.env.DATABASE_URL);
    if (!['localhost', '127.0.0.1'].includes(hostname)) {
        throw new Error(`Refusing to replace data on non-local database host: ${hostname}`);
    }
    // Generated videos are not kept in git, so a fresh clone uses the copy from the project home page.
    if (!fs.existsSync(STORY_VIDEO)) {
        fs.mkdirSync(path.dirname(STORY_VIDEO), { recursive: true });
        fs.copyFileSync(SAMPLE_VIDEO, STORY_VIDEO);
    }

    const passwordHash = await bcrypt.hash('password123', 10);
    const videoUrl = `/api/files?path=${STORY_VIDEO.replace(/\\/g, '/')}`;

    await prisma.$transaction(async (tx) => {
        await tx.activityResult.deleteMany();
        await tx.assignment.deleteMany();
        await tx.studentStory.deleteMany();
        await tx.classMembership.deleteMany();
        await tx.class.deleteMany();
        await tx.parentChild.deleteMany();
        await tx.user.deleteMany();

        await tx.user.create({
            data: { username: 'admin', displayName: ADMIN_NAME, passwordHash, role: 'ADMIN' },
        });

        const parents = {};
        for (const [key, [displayName, username]] of Object.entries(FAMILIES)) {
            parents[key] = await tx.user.create({ data: { username, displayName, passwordHash, role: 'PARENT' } });
        }

        for (const cls of CLASSES) {
            const classRow = await tx.class.create({ data: { name: cls.name, createdAt: daysAgo(21) } });
            const [teacherName, teacherUsername] = cls.teacher;
            const teacher = await tx.user.create({
                data: { username: teacherUsername, displayName: teacherName, passwordHash, role: 'TEACHER' },
            });
            await tx.classMembership.create({ data: { userId: teacher.id, classId: classRow.id, role: 'TEACHER' } });

            const assignments = [];
            for (const [title, appId, ageDays] of cls.assignments) {
                assignments.push(await tx.assignment.create({
                    data: {
                        title,
                        appId,
                        classId: classRow.id,
                        createdAt: daysAgo(ageDays),
                        dueDate: new Date(Date.now() + (7 - ageDays) * DAY),
                    },
                }));
            }

            for (const [displayName, family, scores] of cls.students) {
                const student = await tx.user.create({
                    data: {
                        username: usernameFor(displayName),
                        displayName,
                        avatar: avatarFor(displayName),
                        passwordHash,
                        role: 'STUDENT',
                    },
                });
                await tx.classMembership.create({ data: { userId: student.id, classId: classRow.id, role: 'STUDENT' } });
                const parentNo = PARENT_OF[displayName];
                if (parentNo) await tx.parentChild.create({ data: { parentId: parents[`p${parentNo}`].id, childId: student.id } });

                for (let i = 0; i < scores.length; i++) {
                    if (scores[i] === null) continue;
                    const assignment = assignments[i];
                    const doneAt = new Date(assignment.createdAt.getTime() + DAY);
                    const isStory = assignment.appId === 'story-studio';
                    await tx.activityResult.create({
                        data: {
                            assignmentId: assignment.id,
                            userId: student.id,
                            score: scores[i],
                            status: 'COMPLETED',
                            details: isStory ? { videoUrl, storyTitle: STORY_TITLE } : {},
                            createdAt: doneAt,
                        },
                    });
                    if (isStory) {
                        await tx.studentStory.create({
                            data: {
                                userId: student.id,
                                title: STORY_TITLE,
                                prompt: "Rahim's family story",
                                videoUrl,
                                status: 'COMPLETED',
                                createdAt: doneAt,
                            },
                        });
                    }
                }
            }
        }
    }, { timeout: 60000 });

    for (const model of ['user', 'class', 'classMembership', 'parentChild', 'application', 'assignment', 'activityResult', 'studentStory']) {
        console.log(`${model}: ${await prisma[model].count()}`);
    }
    console.log('Logins: admin, teacher1-3, parent1-15 (password: password123)');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(() => prisma.$disconnect());
