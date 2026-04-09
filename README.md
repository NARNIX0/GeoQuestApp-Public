GeoQuestApp by Abdurrahman & Sebastian at KU

GeoQuest is a react native app in expo that enables users to discover and log virtual caches tied to real-world GPS locations. 
Users must physically travel to locations and use mobile sensors and application features to unlock and record finds.

Tech Stack

1.React Native
2.Kingston uni geoquest rest api
3.firebase storage 
4.asynctstorage
5.google maps
6.expo (location, sensors, image picker)

Sensors Used

1.GPS- for the live location tracking used to calculate the distance between a player and a particular cache, also allows player to then unlock a cache once they are within 30m
2. Magnetometer - reads device heading to give an approximate compass direction to the cache e.g (north, NE, east, SE etc.)
3. Camera - players can take a photo as evidence of finding a particular cache 

Features

1. Join an event via the profile screen
2. view all cahces on the main screen map with markers denoting their respective 
3.cache detail screen shows the distance, compass direction, clue and points awarded for any particular cache
4.proximity unlock enables players to log a cache once they are within 30 meters
5.can mark a cache as found with photo evidence
6.photo of logged cache is stored on the cloud
7.leadrboard of all players and their total updated points
8.duplicate find protection to avoid any cheating by spamming the same cache
9.gmaps navigation via deep link

Setup !!

clone repo into IDE of choice 

cd to GeoQuest 

open a bash terminal within your IDE

in the terminal type - 
  npm install
  npx expo start 

Install the Expo go app on your android or apple device
then scan the qr code in the terminal on your IDE with the expo go app qr code scanner 

enjoy (more caches coming soon...(ish))

Team - 
Abdurrahman Alsharef dev/ramen
Sebastian Olah dev/seb

work was split across feature branches between me and seb and merged into main with peer reviewed pull requests on a screen sharing call on discord 
