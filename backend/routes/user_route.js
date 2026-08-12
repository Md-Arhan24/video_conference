const {Router} = require('express');
const {register,login,addToHistory,getUserHistory} = require('../controller/userController');

const router = Router();

router.route('/login').post(login);
router.route('/register').post(register);
router.route('/get_all_activity').post(getUserHistory);
router.route('/add_to_activity').post(addToHistory);

module.exports = router;