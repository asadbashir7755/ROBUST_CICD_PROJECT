const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const { User } = require("../models");
const { generateTokens } = require("../utils/generatetoken");
const dotenv = require("dotenv");

dotenv.config();

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "/auth/google/callback",
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        let user = await User.findOne({ where: { googleId: profile.id } });

        if (!user) {
          user = await User.create({
            googleId: profile.id,
            name: profile.displayName,
            email: profile.emails[0].value,
            // avatar: profile.photos[0].value, // User model doesn't have avatar field? I'll check.
            // My User model didn't have 'avatar'. Mongoose schema didn't have it explicitly step 682?
            // checking step 682: name, username, email, phone, country... no avatar.
            // So Mongoose 'new User' with avatar effectively ignored it (unless strict: false).
            // Sequelize will error on unknown field. I'll omit avatar.
            isVerified: true,
            authProvider: "google"
          });
        } else {
          if (!user.isVerified) {
            user.isVerified = true;
            user.authProvider = "google";
            await user.save();
          }
        }

        const tokens = generateTokens(user.id);
        return done(null, { user, tokens });
      } catch (error) {
        console.error("Error in Google strategy:", error);
        return done(error, null);
      }
    }
  )
);

passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((user, done) => {
  done(null, user);
});