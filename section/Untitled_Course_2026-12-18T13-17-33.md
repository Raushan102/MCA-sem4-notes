# Untitled Course

*Unknown Instructor*

## 20. Define an Index Route for Rooms

*Unknown Instructor*

[Open the lecture](https://www.udemy.com/course/fast-api-masterclass/learn/lecture/57016801#overview)

### Transcript

**[00:00]** Welcome to the next section of the course. and we'll also introduce errors, static files, and path parameters, which are custom segments of the path. So our goal in this lesson will be to add another route to our application that will return a list of rooms. So a route like this one that returns a list of multiple entries of the same kind of resource is sometimes called an index route.

**[00:21]** When we use the word resource, that word simply means an entity that has some value in our business domain. So a resource on a website like Airbnb might be a construct like rooms, or users, or payment methods. So there's usually going to be index endpoints to return a collection of those resources. So here, after our first route handler, I'll add a line break.

**[00:42]** And once again, I'm going to access the `app` object and invoke the `get` method to add another GET route. This one can be to a new path called `/rooms`. And once again, we can provide the `status_code` parameter indicating that if the response succeeds, it's reasonable to expect a 200. So I'll reach into my `status` module and access that `HTTP_200_OK` constant.

**[01:03]** As a reminder, what this returns back is a decorator. So we need to provide the `@` symbol right here, and then below we can define the actual function. So here, I'll declare a Python function, and I'm going to call it `get_rooms`. Once again, the name of the function is up to us. FastAPI automatically knows to associate this route and this HTTP verb of GET with this associated function, so the name is up to us.

**[01:26]** But ideally, your function name should describe exactly what the function is going to be doing in your application. So what we're going to do here in the body of the function is define three basic Python dictionaries. Now, in the real world, the way that you would fetch this kind of room data is by talking to the database, which is where your data is going to permanently live.

**[01:48]** For now, we're going to keep things simple and relatively contrived by creating these dictionaries inline, and they're going to serve as effectively our mock or dummy rooms for the time being. Later on, we're going to transition to a more real world approach where we're going to have a complementary database where we are going to save these rooms and then fetch them from.

**[02:09]** So here, let's define three variables. The first one will be `apartment`, and I'll set this equal to a Python dictionary. And every room is going to have five total attributes. The first one is going to be `id`, which is going to be a unique numeric identifier for each room. This one can have an ID of 1, since it's all just arbitrary fake data.

**[02:29]** Each room is also going to have a name. Let's just find a name here, something like Sunny 2- bedroom apartment. Every room is also going to have a price per night, which is what the attendee has to pay the host to stay there. Let's say this apartment is $200 per night. We're also going to have a number of bedrooms.

**[02:47]** You can set that to be two. And also have a number of bathrooms. You could set this to be something like 1.5. And if you want to customize these numbers or values, feel free. This is all just fake data. So since all of our other rooms are going to have a very similar shape in the sense that they're going to have the exact same properties, I'm just going to copy and paste this apartment definition down below two more times, and we'll adjust the other records accordingly.

**[03:14]** So this one, let's call this one the `house` variable. This will have another ID like two. This can have a name like Cozy 3-bedroom house. And maybe the price per night will be $350. It's going to have three bedrooms and, let's say, 2.5 bathrooms. And down below for our final room, let's call this the `studio`. This will have an ID of three.

**[03:33]** We'll give it a name of Modern studio near museum. The price can be something on the cheaper side. Let's say $150. It's going to have one bedroom and one bathroom. All right, there we have it. So now we have our inline dictionaries. Once again, the problem with this approach is whenever our server shuts down or it restarts, this is just in-memory Python data.

**[03:54]** So it's going to disappear as soon as the Python server restarts. In fact, it's going to disappear as soon as the route handler function completes and returns the data back to the client. So once again, this is just fake data for the sake of example. So down below, in order to specify the response that we're going to send back to the client, we're going to use the `return` keyword.

**[04:16]** And here, I'll create a Python list. And I'm going to populate it with the three entries up above. So `apartment`, `house`, and `studio`. Save that, and that should do it. So now we should have a new `/rooms` endpoint. So let's go ahead and test it out. So I'm going to shrink my VS Code and transition to the browser here.

**[04:34]** And make sure this is nice and blown up. So here, I'm going to navigate to our new route of `/rooms`. And now you're going to see we're going to get a JSON response consisting of an array, which is basically the equivalent of a Python list. And that array is going to store three objects, each one representing a JSON translation of the dictionary that we declared within our Python code.

**[04:56]** As another way that you can access the exact same endpoint, as a reminder, you can always go to `/docs` here, which will access the Swagger docs. Here, we're now going to have this new route of `/rooms`. So we can click this caret to expand it, click Try it out, and click Execute. This will make the exact same request, but from the documentation page.

**[05:17]** And here, you can see the exact same response body. It's always going to be the same. It's always going to be consistent. But now we have a second `/rooms` endpoint on our server. We made it a GET request, because this is still fetching data rather than creating data. And now we are returning back a collection of fake rooms.

## 21. Path Parameters

*Unknown Instructor*

[Open the lecture](https://www.udemy.com/course/fast-api-masterclass/learn/lecture/57016803#overview)

### Transcript

**[00:00]** We currently have three total rooms, and each one of them has a unique identifier. That is the value corresponding to the `id` key right here. So let's imagine that we had a route like `/rooms/1` within our application, which would fetch the very first room, this apartment right here with an ID of one. Similarly, we could have another route like `/rooms/2`, which would fetch the room with an ID of two, this house right here.

**[00:25]** Now in the real world, an application like Airbnb is going to have millions of listings, and thus it's going to have millions of IDs for its houses. So obviously we cannot define a million individual routes with unique numeric identifiers. That approach is not scalable at all. So to solve this problem, we need a dynamic portion of the path of the URL segment that could match anything.

**[00:49]** So in other words, if we can define a route within FastAPI, where we are going to have a common prefix of `/rooms`, then we can tell FastAPI that after `/rooms`, we're going to have some identifier here, what's called a path parameter, which is just going to be a dynamic portion or segment of the URL. Whatever value follows here after `/rooms`.

**[01:10]** So a path parameter is kind of equivalent to a function parameter. A path parameter is some portion of the path that's going to be populated by a dynamic value, in the same way that a function parameter is some portion of the function that's going to be populated by an input or a dynamic piece of data flowing into the function.

**[01:30]** It's the exact same idea here, in that we want to enable flexibility by not hard coding a specific number within our route, but rather allowing it the flexibility to be any value whatsoever. To begin, I know that I'm going to want to use these dictionaries within multiple different functions now, because `get_rooms` can return, say, the apartment as part of a batch of rooms, while the endpoint of `/rooms/1` can return the apartment by itself.

**[01:57]** So to enable these variables to be referenced by any function or any route handler within the file, let's begin by moving them outside of the `get_rooms` function. So here, I'm just going to cut this up above, and I'm going to paste it at the very top, right after our app instantiation, like so. Let me de-indent this, just to make sure there's no complaints. There we go.

**[02:19]** And then here, of course, I can remove these former comments, like so. And I can also remove this extra line break that is no longer necessary as well. Next, let's define our new function. I'll do it right here below rooms. So once again, I'm going to do `@app.get`, and now we're going to have, of course, a route beginning with `/rooms`, and then I'll place another forward slash.

**[02:42]** And let's say we write something like `room_id`, because this is meant to serve as the identifier of the room. This syntax is not going to work, of course, because this would literally create a route called `/rooms/room_id`. It would just be a singular route. So we need some way to tell FastAPI that this portion or segment of the path is dynamic.

**[03:03]** We can do that by wrapping this name within curly braces. So here, before `room` and after `id`, I'm going to add an opening and closing pair of curly braces. This name, by the way, is totally up to us. We can do `room_id`, we can do `id`, we can do whatever. The important thing is that it's going to be wrapped in curly braces, and that is how FastAPI recognizes it as a path parameter, as a dynamic portion of the path.

**[03:29]** Afterwards, I'm going to add my usual `status_code` parameter. This is not strictly necessary, but if we're able to fetch a successful single room, we should be returning a 200 as well. So here I will designate a status of `HTTP_200_OK`. By the way, what we are following here is a convention called REST, which is short for Representational State Transfer, and that is just a set of conventions for how we design web APIs and our paths.

**[03:55]** So you'll notice, for example, a route like `/rooms`, which is the plural name of a resource, will have a path like this. And similarly, if we want to fetch one entity or one resource from a collection, the REST convention is to write the full resource first, like `/rooms`, then a slash, and then the unique identifier of that resource.

**[04:15]** So we're going to be following this pattern throughout the application. Again, the route name is totally up to us. You could, of course, have a route like single room, but then you'd still need to have the actual component designating what that room is, and I'm just going to follow the RESTful convention of having the plural resource first, and then a slash, and the unique identifier of the actual resource.

**[04:40]** Down below, we're going to define our route handler function. Let's call this one `get_room`, singular, and here's where the magic happens. For every single path parameter that we declare here, we're going to have it available as an automatic function parameter. FastAPI will automatically pass it in. So here, I'm going to write `room_id`, and it's very important that this name match the exact name that we have right here.

**[05:06]** That is how FastAPI associates this path parameter and will automatically parse it and pass it in to the `get_room` route handler function. There's one more super powerful thing that we can do here, and it's as simple as declaring a type annotation. So here, I'm going to declare a colon and declare `room_id` as an `int`. Let me explain exactly the power of what's going on here.

**[05:29]** So by default, every portion of the path is going to be interpreted as a string. So whenever we declare it as an integer, what that means is when FastAPI is going to execute this route handler, it's going to take or parse this segment of the path. It's going to automatically attempt to cast it or convert it into an equivalent integer.

**[05:49]** Now, if that operation fails, FastAPI is going to throw an error, and we're never actually going to get to the body of the `get_room` function executing. But if it succeeds, then we can be guaranteed that by the time the body of the `get_room` function is running, `room_id` at this point should automatically be and can be assumed to be an integer.

**[06:10]** So simply by declaring a type annotation, we get FastAPI to automatically convert our data type into the desired type with proper error handling. The next step is to have our function return an individual room. So once again, we are not working with a database. We are working with in-memory dictionaries. So I'm just going to simulate a similar example here.

**[06:32]** Let's create a `for` loop. We're going to iterate for every room in a collection that's going to be identical to the one above. You can almost imagine this list as being effectively our database. It is our collection of all of the rooms within our service. So we're going to have `apartment`, we're going to have `house` and `studio`, we're going to iterate over every room, and for every room, which represents every dictionary, I'm going to check if that dictionary's `id` key, more specifically the value corresponding to that ID, is equal to the `room_id` parameter that was passed in into this function.

**[07:09]** So if, for example, we do `/rooms/2`, we're going to check whether the current room's ID is equal to two, and if there is a match, we now know that we are iterating over the correct room, and thus we can return it. And there we go. So that should do it. Regardless of whether we navigate to `/rooms/1` or `/rooms/2` or `/rooms/3`, either one of those options is going to yield, at some point, an `if` statement that evaluates to `True` and returns the corresponding room.

**[07:37]** Now we have not yet talked about all the ways that this can go wrong. For example, what if we provide an ID that doesn't exist? Or what if we provide an ID that is not a number? We're going to talk about those error cases in a future lesson, but for now, let's take a look at the happy path within our browser.

**[07:56]** So I'm going to navigate to Chrome, and now here, we can go to our new route, so something like `/rooms/1`, and there you have it. You can see we are extracting the singular room, so we are iterating over that collection, and we are matching the ID of one here, which FastAPI automatically parsed as an integer, thanks to the path parameter syntax of the curly braces alongside the type annotation of integer, and then it matched the very first room in our list and thus returned it.

**[08:25]** And similarly, if I navigate to `/rooms/2`, that's the exact same path or route being matched within our `main.py` file, still one path, but now this segment of the URL is dynamic, so it's matching on two, looking for the room with an ID of two, and finally, here it is finding the room with an ID of three. So once again, this is path parameters, it is a dynamic segment or portion of the path that we can define, that FastAPI can recognize and parse for us, and in addition, also convert the data type of for us as well.

## 22. Error Responses

*Unknown Instructor*

[Open the lecture](https://www.udemy.com/course/fast-api-masterclass/learn/lecture/57016805#overview)

### Transcript

**[00:00]** In this lesson, we'll take a look at error responses within FastAPI. So what happens when a request does not succeed? So at this juncture, I want to begin by opening up the browser's network tab. If you're unfamiliar, the network tab is going to show us all of the requests coming from the browser. In other words, the client that are making their way to a server.

**[00:20]** So here on any web page in Chrome, you can right click and then you can select Inspect. So if you're using something like Firefox or Opera, you're going to have something similar. This is also alternatively called the developer tools. So it's going to be this panel here on the bottom. For you, it may also pop up on the right.

**[00:38]** Once again, don't worry about those aesthetic differences. It's just a custom configuration setting that you can alter at some later point. So here I'm going to zoom in a bit. There's going to be this network tab. And this network tab is going to show you all of the requests that the website made. So here I'm going to refresh here, like so.

**[00:57]** And you can see down below, we're going to have the singular request. And if I click this, you can see, I'm going to drag this up, that it is going to `localhost:8000`. That is our FastAPI server. It's making a request to `/rooms/3`. It is a GET request. And the response from the server is a 200 OK. Then down below, we're also going to have our headers, which as a reminder, are those key value pairs containing metadata.

**[01:20]** We're going to have headers on both the response from the server and also the request from the browser itself. If you click on Preview right here, you're actually going to see the response from the server. So this is the exact same thing that is being rendered right here. And I think Response is also going to be very similar.

**[01:38]** This is going to give you a more basic string version of what is arriving before it is successfully parsed by JSON. So this is an example of a 200 because it is a successful request. We are actually able to locate the resource with an ID of three on the server. Let's see what happens when we navigate to a room that does not exist.

**[01:57]** So here, for example, I'll replace this with five. So what's going to happen when the `get_room` function executes is that `for` loop and the nested `if` statement will never evaluate to `True`. So thus, the `for` loop will conclude there's not going to be anything returned. And if a function in Python concludes without an explicit return value, it will implicitly return the `None` object, which as a reminder, is Python's representation of nothingness or absence.

**[02:23]** So the server is actually going to return `None` back to the client, to the user. What we're going to get here is the equivalent representation from JSON of Python's `None` object, which is `null`. And `null` in JSON is basically the exact same thing. Remember that these are two different languages, but they're trying to model the exact same real world idea, which is nothingness or absence.

**[02:45]** So we're going to get a `null`. But notice as well that our request here is still returning a 200. And that is because there technically was no error on the server. Nothing went wrong. And this is not exactly ideal. Just because we are not returning any kind of error or just because our code is not failing does not mean that the request officially succeeded.

**[03:05]** The user made a request for a room with an ID of five, and instead we told them everything succeeded, even though we are not returning the room with an ID of five. So it would be much more appropriate to return something like a 404, which is a status code that indicates Not Found. This is technically an error because the requested room with an ID of five does not exist.

**[03:25]** But at least in this scenario, we can see that the server did return something because the body of the function ran. And that is because FastAPI was successfully able to parse the path parameter five and convert it into an integer, thus allowing the `get_room` function to execute in the first place. That is not always guaranteed. For example, let's say I provide a string here that is completely not parsable as an integer.

**[03:49]** For example, I'll provide an arbitrary string of `soup`. So there's no way for FastAPI to convert this into an integer. So now we're going to get a totally different response from FastAPI. And this is the general structure that you're going to see for FastAPI errors. This is actually going to be a Python dictionary that once again is going to be translated into a JSON object.

**[04:10]** It's going to include a top-level `detail` key set to an array, which is equivalent to a Python list. And here, every nested object is going to tell you a sample error or one thing that went wrong. So we can see here the `type` tells us that it was an integer parsing error. More specifically, the `loc` or location was a path parameter, the parameter more specifically of `room_id`.

**[04:31]** And you could see the message that FastAPI automatically generated for the given input or path parameter of `soup` was, the input should be a valid integer, but it wasn't. So I was unable to parse that string as an integer. And now notice down below, instead of the 200 that we were seeing with an ID of 5, we are getting a 422.

**[04:49]** You can see this status code is called Unprocessable Content. And that basically means that the server understands that the client is making some request. It understands and matches to a route, but it's not able to process the request. It's not able to process the actual content. And once again, any error in the 400 family of numbers indicates a client error.

**[05:10]** It was the client that gave us an invalid numeric identifier, right? And thus, it is the client's fault that it gave us an entry of `soup`. And thus, this is the server saying, this is not my fault. This is your fault. I'm unable to process the content you gave me. It's unprocessable content. You can see all of these details here in the Network tab.

**[05:29]** And of course, if you navigate to Preview, once again, you're going to see the exact same output you see up here. We're going to see that exact same `detail` object arrive with all of the entries here representing one error or mistake. I want to show you that we're going to have the exact same result on our Swagger docs.

**[05:47]** So let me close this and navigate to simply `localhost:8000/docs`. And here, for example, we can see our new route up here. So here is `/rooms/{room_id}`. That is the distinct path parameter. Here, I'm going to expand this. And notice now this documentation has expanded so that underneath the Parameters section, it's going to list all of the parameters. So a path parameter is one example of the kind of input or data the client can send to the server.

**[06:12]** Here, it's going to have the exact name that we defined in our code. It's called `room_id`. And it expects an integer type. And it is part of the path parameters, right? So here, for example, I can click Try it out. And I can provide a sample room ID like 3. And once again, execute. And once again, we're going to see the `curl` request.

**[06:31]** This is the exact same code that we can copy and paste into the terminal to make this request from the command line. Here, we can see the full completed request URL. And here, we can see we indeed get a 200 or an OK from the server. And here is the exact same response body that we saw in a separate tab a moment ago.

**[06:48]** Here it is with an ID of 3. And similarly, if I provide an invalid room ID like 5, we are not technically going to get a failure. We are going to get a 200 status code, which is not yet ideal. We're going to fix that a little bit later. But here, you can see we are getting the similar response body of `null`.

**[07:05]** And unlike in the other tab, the docs are not actually going to allow us to put a completely invalid input. So for example, I can try to do something like `soup`. Let's see what happens if I try to execute. It's not even going to make the request for me. Rather, it's going to tell me right here on the page, hey, please correct the failure.

**[07:24]** The following validation error for that `room_id` parameter. You gave me a string, but the value must be an integer. So this is Swagger basically helping out our end user. So if they are unsure exactly what they're supposed to provide before Swagger even makes the request to our server, it's going to tell them, please actually fix your error here in this input field and correct it to an actual ID that works, allowing it to actually make the successful request and give you back the response. All right.

**[07:52]** So that is our basic introduction to errors in FastAPI. In the very next lesson, we're going to wire up the `get_room` endpoint to return a proper 404 Not Found status code. And there's going to be similar options in your web browser.

## 23. The 404 Not Found Status Code

*Unknown Instructor*

[Open the lecture](https://www.udemy.com/course/fast-api-masterclass/learn/lecture/57016811#overview)

### Transcript

**[00:00]** For example, when we navigated to `/rooms/5`, we saw `null` within our browser. So again, what's happening here is when the `get_room` route handler function runs, this `for` loop completes without returning any room because no room matches the given ID. Whenever a function in Python does not explicitly return a value, it implicitly returns the value `None`, which is Python's object representation of a missing or null value.

**[00:25]** And that Python `None` value is translated into the equivalent JSON representation of `null`. And that's not really a good standard because this endpoint is returning a 200 indicating an OK, even though the requested resource has not been found. So what I'd like to do in this lesson is properly return an error status code, more specifically a 404, which indicates that the given resource is not found.

**[00:49]** You've likely seen this error before on the internet. So what we have to do here is in the body of the `get_room` function, we have to manually trigger an error so that FastAPI can return a different status code and a different response body. So let's scroll to the top of the file. And from FastAPI, I'm going to import a special class called `HTTPException`.

**[01:10]** So of course, HTTP, or Hypertext Transfer Protocol, is our web standard for making requests between clients and servers. And exception is the Python word for an error. So this is a class that is basically modeling an HTTP error of any variety. So down below, within the body of `get_room`, I'm going to use Python's `raise` keyword, which we used before with the instantiation of an error class.

**[01:34]** And here I'm going to instantiate that `HTTPException` class. This will trigger an error, but nothing is going to crash. It's simply going to allow FastAPI to recognize that something has gone wrong and return a different response from the regular 200. So the first parameter that we can provide here is `status_code`, which very much like our decorator `status_code`, is going to indicate the status code of the error response.

**[01:59]** And we want a 404, which indicates the resource was not found. Once again, here, you can reach into the `status` module that we imported and target a specific constant. So here, that's going to be `HTTP_404_NOT_FOUND`. There it is. And that, once again, is a little bit more descriptive, which is why I generally prefer it. In addition, we could provide an additional parameter here called `detail`, and that is going to make up the actual body of the error response.

**[02:26]** So we're going to have a top-level key of `detail`, and the value is going to be whatever string we provide here. And usually, this should be something descriptive that describes the exact error. I can go with something like "Room not found," although this is totally up to us. I want us to notice, once again, that our route decorator right here is using `HTTP_200_OK`, and that's totally fine.

**[02:50]** The status code for the `get` decorator is representing the success case. So this is the status code to return in case nothing goes wrong. Here, something will go wrong. We are intentionally raising an `HTTPException`, and so we're specifying the status code in case of failure, and both of those can coexist. All right. So now, let's go ahead and save this and navigate back to our browser.

**[03:13]** And now, we can navigate to a sample room that does not exist. So for example, I'm once again going to go to `/rooms/5`. And now, instead of returning a 200 and a `null`, we're going to see that exact error message that we specified for the `detail` parameter being listed right here, "Room not found." In addition, if I access my developer tools, so right-click and Inspect, and I navigate to Network, and let me refresh the page so we make a fresh request, and we can see it populate right here.

**[03:42]** Here we can see we have the request going out. You can immediately see here by this X that something has gone wrong, and also by the red highlighting. So if I click into this and go into Headers here, we can see all the information. Here is the request. It was still a GET request, but now the status code from the response in the server is a correct 404 Not Found.

**[04:04]** The given room was not located. We're going to see the exact same response if we try this out on our Swagger docs. Let's go to `localhost:8000/docs`. So now, let me close this. We can go to this route right here. And as we saw in the previous lesson, we cannot provide an invalid string here like nonsense. We certainly can provide an integer for a resource that doesn't exist.

**[04:26]** So once again, here I can provide 5. Click Execute. And now down below, you can see we're once again going to get 404 indicating the resource was not found. This indicates, again, a client error because it is the server saying you, the client, gave me an identifier or requested a resource that did not exist. And here you're going to see the exact same detail that we specified for that `detail` parameter.

**[04:50]** I also want us to notice that as I scroll down here, we're not going to see the 404 exist as a possible option here in the documentation. And the reason that's the case is because Swagger is not actually going to read the contents of our function itself in terms of the body. So it's not going to process the code that we've written within the actual `get_room` function.

**[05:12]** It's only going to look at the decorator. It's going to look at some of the additional parameters that we can specify to customize the documentation. But it's not directly looking at the code itself. It's more like a parsing tool, not a code logic tool. And that is why the Swagger docs don't understand that 404 is actually a possible error response code from this endpoint.

**[05:34]** Later on in the course, when we start working with Pydantic models, we can see that we can specify them and have the Swagger documentation auto-update or auto-generate to include that possibility of a 404. But for now, this is just fine. All right, that's all there is to cover in this lesson. So I will see you in the next one.

## 24. Route Order

*Unknown Instructor*

[Open the lecture](https://www.udemy.com/course/fast-api-masterclass/learn/lecture/57016915#overview)

### Transcript

**[00:00]** In some situations, you have to be careful about the order in which you declare your FastAPI routes. So let's imagine that our product manager comes to us and asks us to add a new route to our site for the frequently asked questions. And let's say they ask for the route to be `/rooms/faq`. And this route can return something simple like a dictionary where the keys are going to be some kind of question or detail and the values are going to be the answer.

**[00:28]** To keep things simple, maybe we could have something like the check-in time and the checkout time. So let's say you go ahead and fulfill this request. So you open up `main.py` and you say, okay, I'm going to define a new route. Once again, it's going to be fetching data. So I'm going to make this a GET request.

**[00:48]** So here, once again, I'll do an `@` sign and `app.get`. And I'll define a route called `/rooms/faq`. And if everything succeeds, of course, the status code should be `status.HTTP_200_OK`, like so. And here, I can define a sample Python function like `get_room_faq`. And here, I can do something simple like return a dictionary. We'll have a `check_in` key here.

**[01:11]** Maybe that can be a value like "From 3 PM." And similarly, we can have a `check_out` key. And that could be something like "Until 11 AM." The actual return value here is pretty insignificant. And you might think to yourself, okay, this looks great. I have a new route within my application. Let's see what happens when we try to access this route within our browser.

**[01:34]** So I'm going to navigate back to Chrome. And here, let us go to `localhost:8000/rooms/faq`. And we're going to get an error. So take a moment and see if you can figure out exactly what is happening here. The hint is actually going to be in the error response that we see on the screen. Notice it says we have an error.

**[01:54]** And the `type` is `int_parsing` for the `room_id` parameter. That doesn't make sense because our FAQ route doesn't even include a `room_id` parameter. So which route does include a `room_id` parameter? That's going to be `get_room`. So if we return back to our code, what's happening here is the order in which we are declaring the routes is the order in which FastAPI is going to try to match them.

**[02:19]** So of course, `/rooms/faq` is not going to match this route. It's also not going to match this route. But it is going to match this route, right? Because all we declared here is it's going to be a GET request. The prefix is going to start with `/rooms`. And then after the slash, we're going to have some kind of identifier called `room_id`.

**[02:41]** And that is what is matching the string of `faq`. Now, we know that it should be a number. We also tell FastAPI that it should convert that string representation of a number to an integer. But FastAPI doesn't know that business logic. FastAPI is simply saying, hey, `/rooms/faq` does match this path right here. It's going to supply `faq` as the `room_id`.

**[03:03]** Then the conversion into the integer is going to fail. We saw this exact error a few lessons ago. And thus, it's going to raise the exception. And we're never actually going to get to the evaluation of this route right here at all. So the solution here, of course, is to drag this route definition up so that it occurs before the dynamic one with the path parameter.

**[03:26]** This one is the more specific route. So we want FastAPI to match this first. And only if the route does not match do we want to move on to this one right here. So this will allow the FAQ route to exist. And then once that doesn't match, say for a route like `/rooms/3`, then FastAPI can move on to this route right here, match that one, and understand that the path parameter or dynamic segment is going to be equal to 3.

**[03:53]** a new request to this page by re-executing, now we're actually going to find the proper endpoint and return the corresponding response to the client. So once again, the order of the routes that you declare matters in these kinds of situations.

## 25. Serving Static Files from Endpoints

*Unknown Instructor*

[Open the lecture](https://www.udemy.com/course/fast-api-masterclass/learn/lecture/57016919#overview)

### Transcript

**[00:00]** In this lesson, we'll define an endpoint that will allow a user to download one or more files from our application. So we're going to begin by creating a directory within our code base that's going to store the files. And then for every single file within that folder, FastAPI is going to create a complementary route or path in order to download that file.

**[00:20]** So we can think of this operation as equivalently defining a route for each file within this folder. So we can begin by creating a new directory at the top level of our project here. I'm going to call this directory `assets`. So I'm going to click this icon right here and call this `assets`. And then in this lesson, I attached a resource for us, which is this FAQ PDF file.

**[00:42]** But honestly, the contents of the file doesn't really matter. You can choose whatever document or PDF or text file you want. This is just one example. And the intent here is that this document, this PDF is going to replace our FAQ endpoint. So the user can download this fictional set of questions from this new endpoint that we're going to define.

**[01:02]** So this FAQ PDF file, which I currently have at the top level of my project, I'm going to drag it into `assets`. What this means is eventually when we set everything up, we're going to be able to go to `/assets` `/faq.pdf` and download that file. It will automatically have a route for it. And similarly, if I have five other files within `assets`, they're also going to be downloadable by accessing the path representing the file name.

**[01:28]** And furthermore, it's also going to be recursive, which means it's going to go any number of directories down. So for example, if we have say `assets` with a nested folder like `a` and another folder within that like `b`, and then `somefile.pdf`, we're going to be able to navigate to `localhost:8000` `/assets/a/b` `/somefile.pdf` within our browser and download that file as well.

**[01:50]** So the creation of the folder by itself is not enough. We actually need to configure FastAPI to understand that it is creating a path for every file So within our actual application right here, let me hide the Explorer. What we're going to do is take the `app` object right here. I'm going to invoke a method on it called `mount`.

**[02:09]** So what `mount` is going to do is exactly what we mentioned. It's going to basically declare what you can think of as a nested application within the server that's wholly responsible for serving the files from a specific directory within our project. So this is going to accept a couple of parameters that we're going to need to customize to tell FastAPI exactly where this folder is located.

**[02:32]** So the very first argument we're going to provide is the actual URL or path that's going to be created within the browser for all of our files. And this does not need to match the folder name, but I'm going to keep it consistent. And here, I'll declare a path of `/assets`. So this means we're going to be able to navigate to `localhost:8000/assets` in order to download any of the static files described here.

**[02:56]** The next thing we're going to need to pass in is an instance of the `StaticFiles` class. So here, I'm going to import not from FastAPI, but from `fastapi.staticfiles`, which is a nested module within the FastAPI library. You can think of a nested module as like a folder or directory of additional exported constructs. So within this `staticfiles` module, I can import the `StaticFiles` class.

**[03:19]** And here, as the second argument to the `mount` method, I'm going to instantiate that class like so. And then this class constructor is also going to accept a couple arguments that are going to be important. So the first one is going to be `directory`, and `directory` is going to designate the actual folder where FastAPI is going to create all of these routes for all of the files.

**[03:42]** So here, I'll once again designate `assets`, and this is relative to the top level of our project, and this is the actual reference to the `assets` directory that we just created. These two do not need to match. So for example, you can call this something like `files` or `resources` or `static`. It's up to you. I'm just calling the actual path in our browser `/assets`, and it's going to map to the directory called `assets` right here within our project.

**[04:08]** And then one more thing that we need to do is actually pass another keyword parameter here. I'm going to call it `name` here. And I'm going to set this also equal to `assets`, and this is more for internal FastAPI record keeping. I don't actually know much exactly of what technically is happening behind the scenes, but I need to provide a `name` parameter here.

**[04:30]** And in all of the documentation I've seen, it's once again going to mirror the name of the directory that you have, but it's a technical requirement for FastAPI to be able to configure everything. All right, so at this point, we have everything set up. So we have an `assets` directory referenced here. In order to access any of the files within it, we can navigate to `/assets` within our browser.

**[04:53]** And once again, FastAPI is going to mirror the directory structure here, and for each nested directory, it's going to be another forward slash Then we can write up any file and download it directly. Once again, because all this is public, you should not be storing any kind of sensitive data or sensitive files within your assets directory. This should only be publicly available information.

**[05:16]** So if you want your server to serve these files that are available for users to access at any time, you can do so with this approach. Usually, whenever you're making a big change like this, you're mounting sort of a secondary application for serving static files, it is a good idea to restart your server. So here I'm going to just drag my terminal over from the other window, and I'm just going to make sure that here I shut down the server with Control + C, and then I'm going to restart it with `uv run fastapi dev`, and that should do it.

**[05:47]** So now we are serving those files. So now within our browser, you navigate back to here. Here, this is our former route. Now here on `localhost:8000`, I can navigate to `/assets`. That is our link that we provided as the first argument to that `mount` method. And now here I can access any existing file within the corresponding `assets` directory.

**[06:08]** For example, I can refer to `faq.pdf`, and if I click this, you can see we're going to download and retrieve the actual file from the server. So the request to FastAPI is saying, please give me this resource, which FastAPI can map exactly back to the `assets` directory and its nested `faq.pdf` file, and thus return the exact document back to us.

**[06:28]** And again, if we had any number of nested directories here within `assets` for every single one and for every single file, it's simply going to be a matter of referring to the correct directory structure using your URL, using your path. And once you refer to that file, FastAPI will basically have a route for it defined. So now that we have all this functioning, we can return back to our editor and we no longer need our old FAQ endpoint.

**[06:54]** So I'm going to remove it right here. And there you have it. That is how you enable static files in FastAPI, which basically just allows the server to enable the user to download a requested file that is going to be housed within a dedicated directory within your project.

## 26. FastAPI VSCode Extension

*Unknown Instructor*

[Open the lecture](https://www.udemy.com/course/fast-api-masterclass/learn/lecture/57017091#overview)

### Transcript

**[00:00]** which we installed in the first section of the course. Now that we have a few routes defined, this extension can be helpful. Now, it's still relatively early in the development of this extension, so it may add features over time, but the primary advantage right now is that the extension can help us navigate to any route definition within our application and also see all of our routes at a high level.

**[00:23]** So as soon as you install the official FastAPI extension, you're going to see this icon here on your navigation bar on the left. This is the extension, and it's pretty simple. It's just going to show you all of the routes within your application, which is going to include the HTTP verb, the actual route itself like `/` or `/rooms`, and then the corresponding named Python route handler function.

**[00:46]** You can click on any one of these routes to be automatically taken to that definition in your code, to wherever the route handler is located. Right now, all of our code is, of course, within one file, but as we expand this project to include multiple files and multiple routes and dozens of endpoints, it becomes a little bit harder to navigate.

**[01:05]** It becomes a little harder to find where all of these routes are located, and this resource is going to list them all very elegantly here. You can click on any one of them to open the correct file and navigate to the exact correct location. There's also going to be a shortcut available to do the exact same thing directly within VS Code, and the shortcut is going to be Command + Shift + E on a Mac or Control + Shift + E on Windows.

**[01:31]** So I'm going to press that shortcut. That's going to bring up this pane that's once again going to list all of the operations. You can once again navigate with your arrow keys and press Enter to select a specific route definition, and furthermore, within this popup as well, you can also search for a specific operation. So obviously, we don't have that much variety, but if I search for room, you can see it's going to match the best match up front and limit or filter the search results, allowing us to find the exact route that we're looking for, very quickly navigate to that exact definition in the correct file.

**[02:06]** So that is a quick introduction to the VS Code FastAPI extension.

## 27. Setting Up VSCode Debugger

*Unknown Instructor*

[Open the lecture](https://www.udemy.com/course/fast-api-masterclass/learn/lecture/57017097#overview)

### Transcript

**[00:00]** The debugger will allow us to pause the execution of a route handler so that we can walk through the lines of code one at a time and identify any issues or bugs. This can be super helpful, so I wanted to introduce it very early on in the course. So if you're experiencing any kind of error, you can pause your code within any route handler and slowly walk through the lines one at a time.

**[00:22]** The good news is VS Code has built-in support for debugging Python applications through the Python extension that we installed earlier. We just need to tell the editor how to start our FastAPI server using its debug process. We do so through a launch configuration file. So on the left-hand side of VS Code, you're going to see this icon.

**[00:42]** It's like the play button with a bug over it, and this is the Run and Debug pane. So I'm going to click this. And here, I'm going to choose this option right here, create a `launch.json` file. This is going to give us a whole bunch of options depending on all of the different types of software or different languages that you work in within VS Code and also the extensions that you have installed.

**[01:05]** So here, I'm going to choose Python Debugger, and that will reveal an additional list of options. I'm going to scroll down in this list until I find FastAPI and select it by hitting the Enter key. And there we go. So this is going to create a `launch.json` file within the `.vscode` directory at the top level of the project.

**[01:24]** And this is just going to configure the settings for the launching of the application in debug mode. So you can see right here under the hood, it's still going to run the Uvicorn server, which is the exact same server that is running when we execute `uv run fastapi dev`. It's just going to kind of manually run the server for you.

**[01:44]** So just to clarify, you should not be running your application server within the terminal at the same time as you're running it here within VS Code. It should be one or the other. So whenever you want to debug, you can shut down that server and then start the actual server here within VS Code. So once this is all set up, you can close this `launch.json` file.

**[02:05]** And the next time you want to launch your FastAPI server in debug mode, once again, we can click this icon here. And now on this pane, we can click this play button right here, and that will launch the FastAPI Uvicorn server directly within VS Code in debug mode. You can see here is going to be the server output, and now the application startup is complete.

**[02:26]** You can start to see, for example, all of the routes appear here as well. All right, so that is the basics of how we set everything up. In the very next lesson, we're going to take a look at how we can actually debug within this VS Code interface.

## 28. Using VSCode Debugger

*Unknown Instructor*

[Open the lecture](https://www.udemy.com/course/fast-api-masterclass/learn/lecture/57017101#overview)

### Transcript

**[00:00]** In this lesson, we'll walk through how to use the Python debugger in VS Code to walk through an individual route handler and individual endpoint. Before we actually launch our FastAPI server in debug mode, I want to add one more bit of temporary code. We're going to remove this code at the end of the lesson, but this will allow us to better explain the options that the debugger is going to offer us within VS Code.

**[00:22]** So above this handler right here for an individual room, I'll define an arbitrary function. I'm going to call it `do_something`. And within the body of the function, we can use the `print` function twice. You can literally do something like random stuff and maybe one more, do something. It really doesn't matter. And then here within the body of this handler, whenever we match the room based on its ID matching the path parameter of `room_id`, before we return the room back as the response to the client, I'm going to invoke the `do_something` function.

**[00:53]** That just adds an additional line of code, more specifically a function that we can navigate into, which will become important in just a moment. All right, so the next step is defining what we call a breakpoint. And a breakpoint is a line where the debugger will pause. So we're going to be able to hit an endpoint within our browser such as this one.

**[01:12]** And whenever the code runs into the breakpoint, it's going to literally pause at that moment. We're going to be able to inspect the state of the application and the state of the request at that juncture. The way that we define a breakpoint is on the left-hand side of all of these numbers here for the lines, you're going to see the gutter.

**[01:30]** You can see as I hover my mouse, this red circle where this red dot appears. And for any given line, we can add the debugger by simply clicking. So for example here, for me, it's going to be line 56, the `if` statement. I'm going to add the breakpoint right here. And if you have the `if` statement on a different line, maybe you have a slightly different format with maybe a different line break, you can obviously ignore the exact line number.

**[01:54]** The important thing is I'm going to target the `if` statement line right here. You're also not limited to just one breakpoint. You can add as many as you want. But for now, let's begin with one. So now what we're seeing is whenever a client hits this server endpoint and we get to this line, VS Code, please pause the code for us so that we can debug.

**[02:14]** So now we can go ahead and launch the actual FastAPI server in debug mode. So I'm once again going to navigate to this pane right here by clicking this icon, Run and Debug. And here I'm going to press the green Play button to start the server in debug mode. By the way, if you ever want to shut down the server, it's going to be this red rectangle right here, the Stop button, that will basically terminate the server.

**[02:36]** You're going to see the exact same server output that you see in your regular `uv run` command here in this terminal running right here on the right. But now everything is constrained or contained within VS Code. So once again, when we press Play here, we are effectively launching the FastAPI server. And you do not want this to be running alongside your regular terminal output.

**[02:57]** So in your terminal, if you are running the FastAPI server, you can shut it down with Control + C. And then this command, again, will launch the exact same server or application directly within VS Code, but with additional support for debugging. All right, so the most important thing here is this pane right here. And all of these buttons right now are disabled, but they're going to be enabled whenever we hit a breakpoint.

**[03:20]** So let's navigate to a sample endpoint in the browser, like `/rooms/3`, that will trigger this breakpoint to be hit. So back within Chrome, let's go ahead and access something like `/rooms/3`. I already have it, so I'll just press Enter to issue a new request. And you'll notice that my web browser, or my client, is going to enter into a pending state.

**[03:40]** We can tell because we have this rotating animation right here. So the client is actually waiting for the server to respond. The reason it is paused is because our server is itself in a pending state because of our breakpoint. So now if I transition back to VS Code, you're going to see we're going to have the line with the breakpoint highlighted.

**[03:59]** I want to point out that at this juncture, this line has not yet executed. So we are at the beginning of this line, but the code itself has not yet run. It's also important to note that we placed the breakpoint this time around within a `for` loop. So the next time this breakpoint will be hit will actually be upon the second iteration of the `for` loop whenever we access the `house` element within this list.

**[04:21]** And then on the third iteration, this is all assuming, of course, we have it return, then we're going to be on the `studio`, and we're once again going to hit this breakpoint again. So the breakpoint is not just limited to once. It's as many times as Python is going to hit this line. That's when it's going to pause.

**[04:38]** So here on the left-hand side within this variable section, we're going to see all of the defined variables, which can be pretty helpful. So we are currently on the very first iteration. So we are on the `apartment`. And thus, you can see the `room` variable, the iterator variable declared within a `for` loop, is that very first room dictionary object.

**[04:58]** Here we can see all of its attributes like `id` and `name` and so on. And we also have access to all of the function parameters as well. So `room_id` is the path parameter that we declared right here. And because in our browser, we made a request to `/rooms/3`, we're going to see that value populate right here. All right.

**[05:15]** So now let's walk through what all of these buttons are going to do right here. This very first button right here is going to be Continue. That is going to progress us or continue us until the next breakpoint. So it's important to know that if you have, for example, one breakpoint, and it is not within a `for` loop, and that's the only one, Continue will bring you to the end of the execution, which will just mean the server will actually return the valid response.

**[05:41]** In our case, we're going to hit the next breakpoint, which is actually going to be the exact same one. And now we're going to be on the second iteration within the `for` loop for our house. So notice on the second pause, the data on the left here is going to update. Now this is the second room within our list, the one with an ID of two.

**[05:59]** And the `room_id` parameter corresponding to the path, of course, remains the same. So the goal here with this debugging is we can see the state of our application at this critical juncture to, of course, take a look at the state and confirm if it is what we expect. So for example, here, we know that the ID of the room is two.

**[06:17]** That does not match our desired room ID of three. So at this juncture, we expect that when we continue to our next breakpoint, we should not be returning early here. We should be progressing to the next `if` statement check for the final element within our list. So here, I'll press Continue once again. Now we pause our final breakpoint right here for the third entry of `studio`.

**[06:38]** Now we can see that we have the room with an ID of three. It's going to match here. So once again, Continue is going to bring us to our next breakpoint. There is no additional breakpoints to be found afterwards. So when I press this, now the actual execution of the route handler is complete. You can see no line is highlighted.

**[06:56]** So the server basically returns a regular response. You can see the output right here in the pane on the right. Here is GET `/rooms/3` with a 200 OK response. And now it's done. That's basically the gist in that we can beautifully pause a request and analyze it line by line. Let me show you what the additional buttons right here after Continue are going to do.

**[07:15]** So once again, in order to enter into that break mode, I have to make a new request from our browser. So once again here, the browser is no longer in a pending state. We see the response from our previous request. I'm going to once again issue another request. We are once again paused within the browser, which means we must also be paused within VS Code once again on the very first iteration.

**[07:37]** So this next button right here is called Step Over. What that is going to do is it's basically going to navigate us to the very next line. So in this case, rather than progressing to the next break point, it's actually going to navigate us to the next logical line of execution. In this case, our `if` statement is going to evaluate to `False`.

**[07:56]** So when I execute this line, it's actually going to bring us back to the original `for` loop because this is the internal logic where the iteration progresses from `apartment` to `studio`. So you can see this is a little bit more fine grained because we are not navigating by break points. We're navigating by lines. So if I click this one more time, you can see we're going to navigate to the next line, which is the `if` statement check.

**[08:20]** This is for the room with an ID of 2. This is going to evaluate to `False`. So if I step one more line down, we're once again back to the `for` loop. If I press this one more time, we're now into the `if` statement. And then if I press it one more time, you'll notice that we land on the nested content of the `if` statement, which is our `do_something` function.

**[08:39]** Now, the reason this function is called Step Over is because whenever it comes to a nested procedure like a function, we are literally stepping over that line of code. We are progressing line by line. So when I press this button again to step over, we are not going to navigate into `do_something`. We're simply going to execute it and then navigate to the next logical line of 58, which is highlighted.

**[09:01]** Now, you'll notice on the right-hand side of my terminal, we still successfully ran the `do_something` function. You can see its output right here from the `print` function calls. But we stepped over it. So that is why this functionality is called Step Over, because we're not navigating further down into any given function invocation. We're simply stepping over the line.

**[09:22]** And so here, once again, we are finally on the `return` statement. If I press Step Over, we're going to step over. There are no more further lines to navigate to, since that is the end of the route handler's execution. So we return the response back to the client, and we're done. Let me show you the complementary button right here, which is going to be Step Into.

**[09:42]** That is going to do the complement of actually navigating into a nested function. So once again, we have to trigger the breakpoint. So back within the browser, I'm once again going to re-execute this request. So now back within VS Code, we are stuck on our very first breakpoint. So now, let me once again use the step over functionality a couple of times so that we can navigate through these first couple of iterations until we get back to the third iteration.

**[10:07]** And here, we are now once again on the `do_something` line. Once again, the line that is highlighted is the line that is about to be executed. It is not yet run. We are about to run it. So now, instead of stepping over this line, I'm going to pick this button, which is going to be called Step Into.

**[10:23]** And that will tell the debugger to actually step into that execution. And then the logic is going to apply once again from scratch. So for example, if I step over at this point, we are now within a different function within a different context. So we're simply navigating line by line. So these two will do the exact same thing.

**[10:41]** But if, for example, the `do_something` function had another nested function that it was invoking, once again, Step Over would navigate over that line, over that function call, while Step Into would go one step deeper. Now, the complementary button here is Step Out. And this is in case you want to escape the current context that you are within.

**[11:00]** So let's imagine that `do_something` is 100 lines long. And you realize, OK, I've seen enough of this function. I actually don't want to keep going through line by line, either with Step Over or Step Into. I simply want to finish the running of the current function that I'm within. That is exactly what Step Out is going to do.

**[11:18]** So you'll notice when I press this button right here, we're going to finish running the current nested function that we are within, which was `do_something`. You can see all of the `print` function calls right here, printed on the right. And that's going to bring us back up to the last point of execution. So to clarify, at this juncture, the `do_something` function has actually ran.

**[11:39]** We stepped into it. And then when we pressed this button Step Out, that basically finalized that execution, bringing us back to this line. It's a little bit confusing, because it implies here with the highlighting that `do_something` has not yet run. But now it has. We can see the output here on the right. So now, for example, regardless of whether I press Step Into or Step Over, it's going to navigate us to the next line.

**[12:02]** And then once again, we can see where we are. We can see all of our state right here. And once again, one more execution. And now we're back to the normal starting point. So once again, you are not limited to one breakpoint. You can place as many as you want. You can use the Continue button to navigate to the next breakpoint.

**[12:20]** You can step over a line. You can step into any nested function execution. You can step back out to the higher level function execution. Basically, the idea here is that you're going to be able to navigate your code line by line within VS Code to identify whether the state, There are many more functionalities that are available here and here.

**[12:38]** And they are available in more advanced Python tutorials. But this should be the basics that you need in order to be able to get a quick gist on exactly how a given route handler is executing. Once again, when everything is done, you can shut down this debug server by clicking this rectangle right here, the Stop button. And that should do it. There we go.

**[12:58]** And then moving forward, we can restart our regular FastAPI server within our terminal with `uv run fastapi dev`. But whenever you need to enter into this debugging mode, you can once again shut it down in the terminal and restart it here in VS Code and perform the exact same logic. So that is debugging in VS Code using the Python debugger for FastAPI applications.

## 29. Section Review

*Unknown Instructor*

[Open the lecture](https://www.udemy.com/course/fast-api-masterclass/learn/lecture/57017105#overview)

### Transcript

**[00:00]** As always, let's take a few moments to review everything that we learned. We began with path parameters, which are dynamic named segments of the URL. So many times, for example, we're going to want to fetch, say, one resource or one entity. And the problem is, whenever that resource is identified by some kind of unique value, like, say, an ID, we cannot define an individual route within our application for every possible ID that we could have.

**[00:25]** We need some portion of the route path to be dynamic, to be flexible, to be able to react to any kind of value. And we can accomplish that with a path parameter. So within our actual route definition, within the string, for example, that we pass to the `get` method, we're able to take a portion of it and wrap it in curly braces.

**[00:44]** And that tells FastAPI to match any segment or any value in that position. So, for example, if we have `/coffees/coffee_id` and we wrap `coffee_id` in curly braces, FastAPI will match any value whatsoever after `/coffees/`. And whenever the route handler runs, FastAPI will supply that path value as a parameter to the route handler function. It is critical that you give that function parameter the exact same name as the path parameter so that FastAPI can associate the two.

**[01:12]** In addition, another thing we can do is declare the type of the function parameter for the path. So, for example, we can declare a colon and then something like `int`. And even though path parameters arrive as strings with the type annotation, FastAPI will automatically convert to the requested data type, assuming it is capable of doing so. So, for example, if we declare `coffee_id: int`, FastAPI will take that segment of the path, the dynamic one, and try to convert it into the appropriate integer type.

**[01:41]** So if the body of your route handler function executes, at that point you know that the conversion was successful. If FastAPI is unable to convert the dynamic segment of the path, the path parameter, into the requested parameter for the function, then FastAPI is going to return an error response instead. Next up, we talked about the 404 status code, and that indicates Not Found.

**[02:03]** So this is the server responding to the client and telling it, hey, client, you did something wrong. You requested some kind of resource with some kind of identifier that I was not able to locate on the server. This is considered a client error, not a server error. So it is in the 400 family of errors. Now, a function without an explicit return value will implicitly return `None`, which is Python's object representation of nothingness or absence.

**[02:29]** And JSON will convert that `None` into its equivalent, which is `null`. The problem is the simple returning of nothing does not necessarily mean any kind of error. So as we saw in our rooms example, whenever we were unable to locate the room, the function would simply return `None`, and the status code would remain 200, even though that is technically incorrect because we were unable to find the requested resource.

**[02:53]** So you should return a 404 whenever you cannot find the requested entity. In order to do so, we can import a special error class from FastAPI called `HTTPException`. And within the body of a route handler, we use the `raise` keyword followed by an instance of that class. And we pass in two parameters to the constructor. The first one is `status_code`, which indicates the desired status code.

**[03:16]** That is where we can provide either the integer 404, or even better, reference the correct constant from the `status` module. That just reduces the chance of error, for example, when typing, and also gives it a little bit more context because all those constants include the corresponding name of the status code. And then for the `detail` parameter for the `HTTPException` class, you provide the custom error message that FastAPI will send back as the actual response to the client.

**[03:43]** So the request will still technically complete in the sense that the server will return something back, but it's going to be a 404 status code with a different payload compared to the originally requested resource of the room. We also talked about the importance of route order. So FastAPI is going to receive a request, it's going to match it to an appropriate route, and it's going to parse the routes from top to bottom in the order that they are declared within our file.

**[04:11]** So the problem with that is that a route with a path parameter may accidentally match another route with a hard-coded segment. So, for example, if we have an endpoint like `/coffee/milk`, and we place it after the route with the path parameter of, say, `coffee_id`, the problem there is that the `coffee_id` parameter path will match the one with `milk`.

**[04:31]** It will think that the dynamic segment of the URL matching `coffee_id` is going to be the string `milk`. So whenever you have a hard-coded URL like `/coffee/milk`, you want to place it above the route that has a dynamic portion or the route that has a path parameter. And that will just ensure that the server will first look for the route of `/coffee/milk`, and then if that is not met, then it's going to move on to `/coffee/`, then the dynamic `coffee_id`.

**[04:57]** So declare the routes with fixed segments before the ones with dynamic segments. In other words, the routes with path parameters. All right, we also talked about static files. A static file is basically just a fixed asset or a fixed file that you can allow the users to download. So you can create a sample directory in your project.

**[05:17]** It doesn't matter what it's called. Sometimes it's called `static`. Sometimes it's called `assets`. And FastAPI is able to create a route for every file that is going to be nested within that specified directory. And that can also continue any number of directories deep. So, for example, if you have a nested directory called `some-directory`, you'll be able to access, say, `/assets/some-directory/` and then the name of the file.

**[05:41]** So we're going to invoke the `mount` method upon the `app` representing our FastAPI server. Then we provide a prefix or the path segment for that path. So this is actually going to be the link or the URL the user will access. Usually I call it the exact same name as the folder, but it does not have to be.

**[05:59]** You can certainly vary it up. And then the second argument to `app.mount` is going to be an instance of that `StaticFiles` class that we import. And then we also provide the `name` parameter, by the way. And then basically the entire folder within that code base is exposed, and each nested file is given its own corresponding path to download it.

**[06:19]** So these static files should only be public files. In other words, files that you are not afraid to give to the user. You should never store any kind of sensitive information or sensitive files in that directory. Even if you technically don't provide the user with any way to know about the name of the file or how it's nested, it's still going to be technically publicly available, and that represents a security risk.

**[06:43]** So using the static files feature, you should only allow the user to download files that you're not afraid of exposing publicly. All right, next up, we talked about debugging in VS Code. We have that nice handy button on the left-hand menu, the one with the little bug on it and the play icon, and we configured some settings to create a `launch.json` file to create basically a pre-configured instance of the FastAPI server, which is running on Uvicorn.

**[07:09]** So we run the server, and then we place a breakpoint within our actual code file. So we can hover our mouse on the left-hand gutter to the left of the line numbers, and wherever we place a breakpoint, the server is going to pause whenever that line of code is encountered. Now, we still have to actually go to the browser or the terminal, wherever you're making a request from as a client, and you have to hit that corresponding route.

**[07:34]** But then wherever we have a breakpoint, FastAPI will now pause, so then you can navigate to VS Code and debug. You can walk through the code one line at a time. The pane on the left is going to show you all of the declared variables, all of the function parameters as well. You're welcome to, of course, put your breakpoint in a place like a `for` loop, so you can actually see each iteration in action, and there's going to be a whole bunch of buttons available on the top toolbar to help you do that.

**[08:03]** So, for example, the Continue button is going to navigate you to the next breakpoint. You can place as many breakpoints as you want. There's going to be a Step Over button, which is going to navigate to the next logical line of execution. There's going to be the Step Into button, which will allow you to go one level deeper.

**[08:22]** So, for example, if you are on a line at a breakpoint that represents the beginning of a function invocation, you can then step into that function so you can walk through its lines of code one at a time. So as you familiarize yourself with these commands, you're going to be able to very nicely navigate quickly around your code base and get to the desired line.

**[08:43]** We also quickly talked about the FastAPI VS Code extension, which allows you to very quickly jump to any declared route within your application, and I'm sure that the extension will also expand in the future to introduce new features as well. All right, that's all there is to cover in this section. Hope you had fun, and with that, I will see you in the next one.
