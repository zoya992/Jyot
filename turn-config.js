// TURN server: helps calls connect on mobile networks where a direct connection is impossible.
// From a FREE account at expressturn.com. Anyone who opens the site can read these values, so never put a paid account here.
//
// ON/OFF SWITCH: change the next line to  false  to turn the TURN server off (calls then connect directly only), or  true  to turn it on.
var JYOT_TURN_ON=true;
//
// If a call does not connect: Settings > Calls and microphone > "Test call connection" tells you whether these values work.
var JYOT_TURN=JYOT_TURN_ON?[{
  urls:["turn:free.expressturn.com:3478?transport=udp","turn:free.expressturn.com:3478?transport=tcp"],
  username:"000000002112623018",
  credential:"Jr+2hZtOiiTufwwXyqB02iX6CMo="
}]:[];
