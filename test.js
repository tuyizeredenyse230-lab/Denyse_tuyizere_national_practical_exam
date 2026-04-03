const mongoose = require('mongoose');

// 1. Connection String (Simbuza <password> na password yawe nyayo!)
const dbURI = "mongodb+srv://denyse:<password>@cluster0.mongodb.net/EPMS?retryWrites=true&w=majority";

async function checkDatabase() {
    try {
        console.log("Turimo kugerageza guhuza na MongoDB Atlas...");
        
        // 2. Guhuza (Connect)
        await mongoose.connect(dbURI);
        console.log("✅ Connection yagenze neza kuri EPMS!");

        // 3. Define Schema (Uko 'study' imeze)
        const StudySchema = new mongoose.Schema({
            studentName: String,
            course: String,
            marks: Number,
            status: String
        });

        // 4. Guhamagara collection 'study'
        const Study = mongoose.model('Study', StudySchema, 'study');

        // 5. Kuzana amadata yose (Read)
        const results = await Study.find();
        
        if (results.length > 0) {
            console.log("📊 Amadata yabonetse muri collection 'study':");
            console.log(results);
        } else {
            console.log("⚠️ Database irahuza, ariko collection 'study' ntayadata irimo.");
        }

    } catch (error) {
        console.error("❌ Hari ikibazo muri Connection:");
        console.error(error.message);
    } finally {
        // Gufunga connection
        mongoose.connection.close();
    }
}

checkDatabase();