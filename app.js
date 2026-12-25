const dns = require('dns').promises;
const tls = require('tls');

async function testAtlasConnection() {
    try {
        const records = await dns.resolveSrv(
            '_mongodb._tcp.cluster0.xqo4cjz.mongodb.net'
        );

        console.log('ATLAS DNS:', records);

        const host = records[0].name;
        const port = records[0].port;

        const socket = tls.connect({
            host,
            port,
            servername: host,
            rejectUnauthorized: true
        }, () => {
            console.log('ATLAS TLS SUCCESS:', socket.getProtocol());
            socket.end();
        });

        socket.on('error', (err) => {
            console.log('ATLAS TLS FAILED:', err.code, err.message);
        });

    } catch (err) {
        console.log('ATLAS DNS FAILED:', err.message);
    }
}

testAtlasConnection();



if(process.env.NODE_ENV != 'production') {
require('dotenv').config();
}

const express = require('express');
const app = express();
const mongoose = require('mongoose');
const path = require('path');
const methodOverride = require('method-override');
const ejsMate = require('ejs-mate');
const ExpressError = require('./utils/ExpressError.js');
const session = require('express-session');
const { MongoStore } = require('connect-mongo');
const flash = require('connect-flash');
const passport = require('passport');
const LocalStrategy = require('passport-local');
const User = require('./models/user.js');



const listingRouter = require('./routes/listing.js');
const reviewRouter = require('./routes/review.js');
const userRouter = require('./routes/user.js');

// EJS setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
app.engine('ejs', ejsMate);
app.use(express.static(path.join(__dirname, 'public')));

const dbUrl=process.env.ATLASDB_URL;
// Database connection
async function main() {
    await mongoose.connect(dbUrl);
    console.log('connected to mongodb');
}


const store=MongoStore.create({
    mongoUrl:dbUrl,
    crypto: {
        secret:process.env.SECRET,
    },
    touchAfter:24*3600,
});

store.on("error", (err)=> {
    console.log("error in store",err);
})


const sessionOptions={
    store,
    secret:process.env.SECRET,
    resave:false,
    saveUninitialized:true, 
    cookie: {
        expires:Date.now() + 7* 24 * 60 *60*1000,
        maxAge:7* 24 * 60 *60*1000,
        httpOnly:true,
    }, 
};

// Home route
// app.get('/', (req, res) => {
//     res.send('hello world');
// });



app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize())
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


app.use((req, res, next) => {
    res.locals.success=req.flash('success');
    res.locals.error=req.flash('error');
    res.locals.currUser=req.user;
    next();
});

// app.get("/demouser", async (req, res) => {
//    let fakeUser=new User({
//         username: "admin",
//         email: "admin@gmail.com",
//    });
//    let registeredUser = await User.register(fakeUser, "helloworld");
//    res.send(registeredUser);
// });

// Listing routes
app.use('/listings', listingRouter);

// Review routes
app.use('/listings/:id/reviews', reviewRouter);

app.use('/', userRouter);

// 404 route
app.all("/{*splat}", (req, res, next) => {
    next(new ExpressError(404, "Page not found"));
});

// Error handling
app.use((err, req, res, next) => {
    let { statusCode = 500, message = "Something went wrong" } = err;
    res.status(statusCode).render('error.ejs', { err });
});

// Start server after database connection
main()
    .then(() => {
        app.listen(8080, () => {
            console.log('server is running on port 8080');
        });
    })
    .catch(err => {
        console.log(err);
    });