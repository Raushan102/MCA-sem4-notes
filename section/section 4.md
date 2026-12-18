# Untitled Course

*Unknown Instructor*

## 30. Query Parameters

*Unknown Instructor*

[Open the lecture](https://www.udemy.com/course/fast-api-masterclass/learn/lecture/57020487#overview)

### Transcript

**[00:00]** In this section, we'll cover query parameters and also expand on validation. We'll learn how to require query parameters, allow optional query parameters, introduce the critical `Annotated` type, and also introduce the Pydantic data validation library on top of which FastAPI is built. So let's begin with a quick technical discussion on query parameters. So fundamentally, query parameters are key value pairs that are attached to the end of a route.

**[00:27]** So the closest analogy to a key value pair would be the entries within a Python dictionary. The key serves as an identifier or a label for the corresponding value. It's the exact same idea, but being applied to the end of the actual route. So query parameters allow the client to customize the request by hitting the same fundamental endpoint, but also specifying additional information.

**[00:51]** A very common use case for query parameters is for filtering. So the client can provide key value pairs to ask for a subset or a smaller collection of the total records that the server would otherwise return. So query parameters have the following structure. At the end of a given route or path, we're going to place a question mark, and that is just the designation that we are beginning the query parameter portion of the path.

**[01:17]** And then we're going to write our key and then an equal sign and then the corresponding value for that key. We are not limited to one query parameter. We can have many of them. And for every two, we separate those entries with an ampersand. And that symbol is found by pressing Shift + 7 on your keyboard. So we can see an example down below.

**[01:38]** At the end of a given path, we place the question mark. And in this example, our first key value pair has a key of `key1`. Then we provide an equal sign and the value for that key, and then to distinguish it and separate it from the next key value pair, in other words, from the next query parameter, we place that ampersand symbol, and then we have the second key, an equal sign, and the corresponding second value for that key.

**[02:05]** So let me show you an example from the real world. There is a website called reverb.com, which is an online marketplace for musical instruments. And here is an example of an actual URL I found. You can see the core path here on the website is `holiday`. And then at the very end, there is a bunch of query parameters. In fact, the website will automatically update the URL as you select various check boxes on the user interface.

**[02:31]** And that way the URL can be copied and pasted and sent to somebody else to recreate the exact same result set. So you can see after `holiday`, we have the question mark designating the beginning of the query parameters. And then we have a couple query parameters. The first one is called `make`, and then the value for that key or for that query parameter is `Gibson`.

**[02:54]** The second query parameter is `condition` and its value is `used`. And then we have two more. The third query parameter is `price_min`, which is set to a value of 2000. And the final query parameter is `price_max`, which is set to 4,000. And we can react to or receive all of these query parameters as parameters within our route handler function.

**[03:15]** And very much like with a path parameter, FastAPI is going to automatically be able to parse them from each client's request. And then we can use those data points, those values within the body of a route handler function. So I want to take a quick moment to discuss the differences between path parameters and query parameters. They can both coexist alongside each other.

**[03:38]** So you can use a path route, for example, `/rooms/1`, and still attach query parameters to the end. And your FastAPI route handler can certainly react to it. So the FastAPI logic can distinguish between the two constructs. And the way it does so is based again on the string that we pass to the actual `get` method. So remember, whenever we designate a path parameter, we wrap it in curly braces, just like we did with `room_id`.

**[04:04]** Therefore, whenever we declare a `room_id` parameter as flowing into our complementary route handler function, FastAPI understands that it is a path parameter precisely because the function parameter name matches the path parameter name within the curly braces. In contrast, if we define any parameters within a route handler that FastAPI cannot associate with a complementary path parameter, then FastAPI is going to assume that those parameters represent query parameters.

**[04:34]** So it's automatically going to take the actual query string from the client, the one with the question marks and the equal signs and the ampersands, it's automatically going to parse that for you to reveal the key value pairs. And every parameter to our function, to our route handler, is going to correspond to one of those keys. And then the value is going to be the actual value that the client supplies.

**[04:59]** So now within the body of the actual route handler, we can utilize the data from the path parameter, the concrete value, such as say the `room_id`, and also we're going to have the corresponding values for all of the query parameters and thus be able to utilize that in our program logic as well. So that is query parameters at a very high level.

**[05:20]** Of course, we're going to dive into this in much greater detail when we start building it out within the project in the very next lesson. I'll see you there.

## 31. Adding a Query Parameter

*Unknown Instructor*

[Open the lecture](https://www.udemy.com/course/fast-api-masterclass/learn/lecture/57020489#overview)

### Transcript

**[00:00]** The next thing I want to do is update the `get_rooms` function to accept a query parameter called `search`. Before we start, I just want to make sure we perform a little bit of cleanup from the previous section. So I have removed all of the breakpoints that I had on the left-hand side here in the gutter. And I've also removed that `do_something` function because that was just for the sake of example.

**[00:22]** So our current code looks like this. So here within the actual `get_rooms` function definition, I'll define a parameter called `search` and using Python's type annotation syntax of a colon, I'll declare the type of search to be a string with `str`. So as we mentioned in the previous lesson, FastAPI is going to know that this is a query parameter because it does not match a path parameter.

**[00:43]** In the same way that here, it knows that `room_id` is a path parameter because it matches this segment right here. Here, there is no search component within the actual route decorated with the curly braces. And thus it knows that `search` is going to be a query parameter. Using plain Python syntax, we can assign a default argument to a function parameter with the equal sign.

**[01:04]** So here after my string annotation, I'm going to add an equal sign and assign a default argument of an empty string. So what this means is if the client does not provide a search query parameter, we're going to fall back to or default to an empty string. And the reason we're going to do this is because an empty string is actually going to be found within any other string.

**[01:25]** So for example, if we search for an empty string within a word like room, that is going to evaluate to `True`. Same thing, for example, if I search for an empty string in a word like studio, it doesn't matter what the string is that we are searching within, an empty string will always be considered to be found within it.

**[01:42]** In fact, even if we search for an empty string within an empty string, that will also evaluate to `True` in Python. So here's where this is going to be relevant. Now in the body of the `get_rooms` function, let's actually perform a search for the query parameter here of search within the names of my three possible rooms. So first, instead of returning early, I'll rename this list to a variable, let's call it `collection`.

**[02:06]** Down below, I'm going to return a list comprehension, which in Python allows us to basically iterate over every element within a list and perform a consistent operation. And what I want to do here is filter it down, or in other words, extract a subset of rooms based on those that match a criteria, which is having the search term that the client provides exist within the room name.

**[02:27]** So here, I'm going to keep every room for the room in the collection above. So Python will perform a full iteration. And then afterwards within a list comprehension, we can also provide an `if` statement and say if the search term is found within the room name. Now keep in mind, the search term may arrive in a variety of different casings depending on how the user types it.

**[02:47]** So I want to play it extra safe here. So I'm going to take the search term, that query parameter, and I'm going to call `lower` on that string to make sure it is all in lowercase. That's basically just normalizing the text to a predictable, consistent format. And then I'm going to search for that search term provided by the query parameter within every room's name.

**[03:08]** So here, I'm going to access room, the current entry that we're iterating over. That is a dictionary. So here, I will index into the `name` key. And then this is also going to give me the value of the room name. And just to make it consistent, I'm also going to call `lower` on this string to make sure the room name is in all lowercase.

**[03:26]** So just to summarize, if I scroll up, we're going to iterate over this collection of three rooms. We're going to look for the `name` key right here. And its corresponding value, like Sunny 2-bedroom apartment or Cozy 3-bedroom house. We're going to search for the search query parameter within the contents here. And if it is found, then we are going to include that room in the result set that we send back to the client.

**[03:49]** And if, again, the client does not give us a query parameter, we're going to compare the presence of an empty string within all of these. And that's going to evaluate to `True` for all three of them and thus return the complete original result set. And generally, query parameters are going to be optional, because you want to have as much flexibility as possible.

**[04:09]** You don't want to mandate or require the client to have to give you certain data, especially when it is not critical to the actual functioning of that endpoint. So it's a good idea to keep your query parameters optional if you can. That's exactly what we're doing here. So with that, our code is looking good. And now we can actually test this logic within our browser.

**[04:30]** So let's navigate to our Chrome browser. And here, I'm going to navigate to our `/rooms` endpoint. And here's where I'm going to attach the actual query parameter. So as a reminder, we have to begin with the question mark. That is how we delineate the start of the query params. And then the actual query parameter must match the parameter name that we defined within the FastAPI function.

**[04:51]** In fact, the way to think about it is sort of the other way around. FastAPI is automatically going to parse this client request to this endpoint. And it's going to look for the query parameters that we find here and map them to the corresponding function parameter. So we have to make sure we get the naming right here.

**[05:09]** So we called our parameter `search`. And thus, FastAPI is going to look for a `search` query parameter. So here, I'm going to write `search`. And then to provide the value, as a reminder, we do an equal sign and then the term. Let's search for something like bedroom. So now we're going to return all of the rooms that have bedroom within the name.

**[05:28]** And you can see, instead of our collection of three, we're only going to get the first two. And as you can see, bedroom is found right here. And bedroom is found right here as well. As another example, I can swap bedroom And now we're only going to get a result set of one because this is the only room that has the text cozy with the name.

**[05:47]** And notice, once again, that we are sending over cozy in our lowercase. We're normalizing both this value and this value right here to ensure a perfect match. So even if I send cozy like this, like say capital C-O lowercase c-y, we're still going to be able to find that match. In fact, it looks like the browser is even going to try to normalize it itself, but we're being extra careful on the server side as well.

**[06:10]** It's also important to note that if we omit the query parameter entirely, so if we get rid of this entire portion, that is when we're going to fall back to an empty string for the `search` query parameter. And that, once again, is going to return the complete original result set, proving that nothing has broken. To practice some more, let's add an additional query parameter that we'll call `max_price`.

**[06:32]** And `max_price` is going to set the upper threshold of the price. So it's only going to return the rooms whose price per night is lower than that `max_price`. So let's navigate back to VS Code. We're going to follow the exact same syntax. So here, to the `get_rooms` function, I'm going to add one more parameter to the function declaration.

**[06:51]** I'm going to call it `max_price`. And because `max_price` does not exist as a path parameter, FastAPI will know to expect it as a query parameter. `max_price`, in comparison to `search`, we want that to be an integer. And once again, even though the query parameters will always arrive as strings, FastAPI will attempt a conversion here to get it into the desired data type.

**[07:11]** And once again, we're going to provide a default argument, which will technically make this query parameter optional because the client no longer needs to provide it. It can, but we're going to provide a fallback here in case the client does not. So the client will be able to provide `search` or `max_price` or both or neither. So here, let's provide a default argument.

**[07:32]** I'm going to choose 10,000. And by the way, whenever you have a digit like this in Python, you can actually use underscores to break the number up. So here, I'm going to add an underscore here just to make this a bit more readable. So because at this point, list comprehension might get a little bit too complex, what I'm going to do is make this example a little bit more expanded.

**[07:53]** And I'm just going to manually build up the returned list to give back to the client manually. So here, I'm going to get rid of the `collection` declaration right here. I'm still going to iterate over every room here within this collection. I'll actually use a collection variable up above to indicate the final collection that I want to return back to the client.

**[08:13]** I'm going to remove this list comprehension right here. And so for every room that we iterate over, I'm going to perform not one, but two checks. The first one is going to be the exact same that we did previously. So I'm going to take my `search` query parameter, make sure to lowercase the content, and look for it within the room's name, which I'm also going to lowercase.

**[08:33]** And then because I want to return all records that satisfy both of these criterias, and I know that I'm going to have both of these query parameters provided, even if they're working with default values, I'm also going to add an `and` statement right here and check for my second condition. Here, for every room dictionary, I can reach into its `price_per_night` key.

**[08:53]** That will give me the actual price per night value. So I'm going to make sure that it is less than or equal to the `max_price`. So therefore, if a room's price is above the max price, it exceeds the boundaries of the amount of money that the user wants to spend, I'm going to exclude it. So we're going to match the search term and the pricing requirements.

**[09:13]** And if that is met, then for the current room that I'm iterating over, I want to append it to the end of my `collection` list, like so. And when all of that is complete and Ruff has formatted my code nicely, once I complete the iteration over all of my rooms and built up this filtered set, I'm going to return that filtered collection set.

**[09:32]** And there we go. All right, so now we can test this code within the browser. So let's navigate back. And once again, the way this is going to work is, in order to provide query parameters, we're going to provide a question mark. We're going to write out each key value pair, each query parameter name, and equal sign its value.

**[09:50]** And now we're going to use an ampersand to separate multiple query parameters. For example, for my search term, I can once again search for bedroom. And then I'm going to add the ampersand, indicating an and or one more query parameter to provide. And here, my second expected query parameter is `max_price`. I'm going to write it like so, in snake case, the same way that I defined it on the server.

**[10:12]** And then here, I can provide a value, say, a max price of 300. And now you can see we're going to filter this down to just one result set. And here you can see we do indeed have bedroom in the name. And the price per night is less than 300. I can prove this is working by removing `max_price`.

**[10:28]** Now you can see that result set is actually 2. So we can either do bedroom or `max_price` or both or neither. So for example, here I can do another one, say, a `max_price` that's going to be 200, let's say. And now you can see we're going to be able to get all of the rooms. We're ignoring, basically, the name because we're searching for an empty string within the name.

**[10:49]** And that's always going to be true. And now these are the result sets where the price per night is less than or equal to our `max_price` of 200. So play around with this. Try a different combination of query parameters. Try them in different orders. Try removing one but not the other. But this is the basics of how query parameters work.

**[11:07]** Once again, they are key value pairs that we send as part of the route to the server. And they allow us to provide additional pieces of information usually used for use cases like this, like filtering a larger collection to a smaller subset of values. with another term like cozy.

## 32. Optional Query Parameters

*Unknown Instructor*

[Open the lecture](https://www.udemy.com/course/fast-api-masterclass/learn/lecture/57020493#overview)

### Transcript

**[00:00]** Providing a default argument for a function parameter In this case, with the code from the previous lesson, because we provided a default argument for both `search` and `max_price`, both of those query parameters are optional. The client does not need to provide them because the server can always fall back to these two values. Now, it is possible to make our query parameters mandatory, although I would argue that is not always a good technical decision, but I wanted to show you how that syntax would work and the kind of errors that we would get back from FastAPI in the cases that we do not provide that query parameter.

**[00:35]** So here, let's remove the default argument of 10,000, and you'll notice immediately we get an error in VS Code. So it is a technical requirement within Python that parameters without a default value must come first within the function definition. So here, we cannot have `max_price` come after the `search` parameter, which has a default argument. And so here, I'm going to just cut and paste this to come before, and these are still both going to exist as query parameters.

**[01:02]** When the client provides the request to a server, by the way, the client can provide the query parameters in any order that it would like. The order doesn't matter because FastAPI is going to match by the name here. But now, `max_price` is going to be required while the `search` query parameter is going to be optional. So here, let's save this work and transition back to Chrome.

**[01:23]** And now, notice that if I make a request to just `/rooms` by itself, the `search` query parameter will provide a default argument of an empty string, but `max_price` no longer will. And now, because it is required, we're going to get an error. Here, you can see the error `type` is `missing`, and the location of it is going to be a query parameter.

**[01:43]** Previously, when we saw this error message, this said `path` whenever we provided an invalid argument for the path parameter. Now, the problem is the query parameter, more specifically, the `max_price` query parameter, and then the output tells us the message, the error message that is, which is Field required. So now, let's transition back to VS Code, and I want to show you the most common way you're going to handle situations like these.

**[02:08]** So many times, instead of providing a default argument like an empty string or, say, a `max_price` value that's actually a concrete number, rather what you're going to see is you're going to see the use of the Python `None` object. So as a reminder, `None` is an object that represents nothingness or absence, and that's exactly what we're trying to model here.

**[02:28]** We want to be able to figure out whether the client did or did not provide us an actual concrete value in the query parameters. So what I'm going to do here for our `max_price` parameter is I'm going to expand a type annotation to use a union type. So here, I'm going to add a vertical pipe after `int`, and I'm going to also provide my second type of `None`.

**[02:49]** So as a reminder, what this union type represents is that the `max_price` parameter can be either an integer or `None`. And then I'm going to provide, again, a default argument here of `None`. So assuming that the client is never going to send us `None`, and I don't think there's even a technical way for them to do so, the way this logic is going to work is we have made the `max_price` parameter optional because it has a default argument of `None`.

**[03:14]** So the client can either send us a `max_price` integer in the query parameters, or if the client does not send us anything, we're going to default to the Python object `None`, which will also be a nice representation of the fact that we did not get anything from the client, right? Because if we mark this as something like 10,000, now we wouldn't know whether it is the client sending us 10,000 or whether we fell back to 10,000.

**[03:38]** So this is a pattern you're going to see more frequently where `None` is going to serve as the symbolic representation that the query parameter was not provided. So now down below, we can expand our logic. So here, to keep things simple, I'm going to break this up into two nested `if` statements. Let me begin with the first one here.

**[03:57]** I'm going to extract this portion right here, like so. And then within this block attached to this `if` statement, I'm going to expand the condition down below. I'm going to first check if my `max_price` parameter is `None`. So in the scenario that the user does not actually give me a `max_price` query parameter, I do want to include the room.

**[04:17]** I want to be as flexible and as generous with the result set as I can be. If the user does not give me a `max_price`, then we're going to fall back to the default argument of `None`, and I do want to include this room. So this is the first criteria. I'm then going to add an `or` check here in the scenario that the client does provide a query parameter of `max_price`.

**[04:38]** And here, I'm going to check for this logic that we formerly had before, like so. So now, I'm going to remove all this. Let me add my colon right here and indent this. So now, once again, we're going to check for the presence of the `search` query parameter string within the room name. And there, we have a fallback value of an empty string, which is relatively fine because we're going to always match every room in the case of the default argument of an empty string.

**[05:04]** And then we're going to cover both scenarios here, either the client not providing a `max_price`, which case we're going to check for equality with `None`. And if this is met, we don't even need to check the second condition right here. We simply add the room to the collection. And if the client does provide the `max_price` query parameter, we will indeed compare it to the room's price per night and make sure that the price per night is less than the `max_price`.

**[05:30]** All right, so now, we've made our API more flexible. So back in the browser, once again, we can go to `/rooms`. That should work. We're going to get all of our rooms. I can provide a search term, like bedroom. So now, we're going to search for the apartments that have bedroom in the name. And we're basically going to fall back to `max_price` having a default argument of `None`, which is going to include all of the rooms only based on the matching of the search term, and so on.

**[05:57]** Just to practice, let's apply this exact same logic to the `search` query parameter. So back within my text editor, instead of having just a string and falling back to an empty string, I'm instead going to change the annotation here to be either a string or `None` and provide a default argument of `None`. And this is the pattern that you're going to see the most often in FastAPI code.

**[06:19]** So we are making all of these query parameters optional, as indicated by the `None` value. We're still supporting valid entries coming in from the client that we're also going to properly convert with these annotations as well. So you can see here that our type checker is dissatisfied because the `lower` method only exists upon a string. And now `search` actually has the possibility to be either a string or the Python `None` object.

**[06:44]** And `None` does not support the `lower` method. So we need to be a little bit more creative in how we're going to write this code to support either one of those two data types. So I'm going to offer you another way to think about how we can create this result set. What I'm going to do now is I'm going to come back to having a complete collection set.

**[07:03]** Maybe here, for example, I can call this variable `results`, just to switch things up. And here, I'm going to return `results` as well. Let's begin by populating it with all of our available rooms, so `apartment`, `house`, and `studio`. And for every single query parameter we receive, we're going to check if we have it. And if we do have it, we're going to then filter down this collection to only the entries that match that given criteria.

**[07:28]** So for example, here, now `max_price` has the potential to be a `None` value in addition to an integer. So I'm going to check if I have `max_price`. So if `max_price` is equal to `None`, indicating that the client did not send me a value, this is going to evaluate to `False`. And we're simply going to skip it. So by the time we are within the block belonging to this `if` statement, we know that `max_price` is not `None`.

**[07:52]** And thus, it is a valid integer. And thus, we can perform valid numeric operations with that value. So here, I'm going to take `results`. And I'm basically going to apply the exact same list comprehension we had earlier for each room in `results`. So for each room, `for room in results`. And then I'm going to copy this logic right here up above.

**[08:12]** And I'm going to say if the room's price per night is less than or equal to `max_price`. So if we have the `max_price` query param with a valid integer value, then we're going to take the existing `results` collection up above and filter it down based on this criteria and then override the `results` variable. So this might narrow down this list of three entries to, say, two.

**[08:33]** Then we're going to apply the exact same logic for the complementary search query parameter. So if we have `search`, which is validating that `search` is not `None`. And if it is, that's totally fine. We're just going to skip past this respective `if` statement check. But if `search` is not `None`, it's going to be a string. So here, we can apply the exact same filtering logic.

**[08:54]** So we're going to reassign `results` to a list comprehension, `room for room` in whatever `results` is currently, `if`. And then we're going to borrow this criteria right here and paste it in here. Let me remove this code right here. And we could take a look at the elegance of the final code that we have. There we go.

**[09:12]** So now we're basically checking each query parameter one at a time. It reads very elegantly because all of these different components are now isolated and separated. So for every single query parameter we get, we're going to basically narrow down the results set a little bit further, first checking for `max_price`, then for `search`, and finally returning the filtered collection set after it potentially goes through one or both of these filtration processes.

**[09:38]** That's all there is to it. So now just as one more check within the browser, I can go here. I can search for `/rooms` by itself. We go back to `/rooms`. There we go. I can search for a search term like cozy. I can provide a `max_price` here, like let's say 500. I can do `max_price` by itself.

**[09:55]** So maybe `max_price` with a maximum of 200. And you can see that is filtering as well. We can mix and match. We can do either. We can do both. It's all working elegantly. And each query parameter is optional now, which enables the maximum flexibility for the API. So again, we can use default arguments for query parameters as one solution.

**[10:14]** But the common practice you'll see is assigning a default argument of `None`, which indicates the client did not provide a value. So we fall back to `None`. But that will also necessitate the updating of the type annotation because it can now be either Python's `None` object or the actual complementary real data type like an integer or a string. All right.

**[10:34]** So that is how we make our query parameters optional.

## 33. The Annotated Type

*Unknown Instructor*

[Open the lecture](https://www.udemy.com/course/fast-api-masterclass/learn/lecture/57020497#overview)

### Transcript

**[00:00]** FastAPI makes extensive use of a special type So in this lesson, I want to focus specifically on how exactly this `Annotated` type works. So first things first, this type is found within a module in the Python standard library called `typing`. And so the first thing worth noting is this is not a FastAPI specific feature, it is a core language feature of Python.

**[00:20]** And the purpose of the `Annotated` type is to attach metadata to an existing type, right? So metadata just refers to supplemental data, extra data that can be helpful. And when we're talking about a type, we're not talking again about a concrete value, we're talking about a class, right? We're talking about some kind of data type. So for example, a string or an integer or some custom complex object.

**[00:43]** So we are going to be able to attach metadata, additional information to a type. And the type checker is going to be able to utilize it. And furthermore, FastAPI is also going to be able to utilize that metadata at runtime as well. So let's say that we have some kind of generic type. For the sake of example, I'm going to choose a type of string.

**[01:03]** The way you're going to see this syntax within code is going to look like this. You're going to import the `Annotated` type, then you're going to write `Annotated`. In fact, let's assume we have a parameter to a function, let's call it `value`. You're going to see our type declaration using the regular colon syntax. But instead of string, we're going to see `Annotated`, like so, and then `Annotated` is going to be followed by a pair of square brackets, open and closing.

**[01:30]** The most important detail to remember is that the fundamental type of the `value` parameter is going to be the first type you see within the square brackets after `Annotated`. So for example, if I place `str` here, what we are saying is that the `value` parameter in this hypothetical function will be of type string. But after the actual type that is the first entry within the square brackets, we're also going to place a comma here.

**[01:55]** And the second entry is going to be the complementary metadata, which can actually be a concrete value. So this can be something like a list or a dictionary or another string. The key takeaway is this is supplemental data that is being attached alongside the actual type that `value` represents. And FastAPI is going to be able to parse this and utilize this in its logic, right?

**[02:16]** I want to provide this in an actual concrete example. You do not need to follow along, but what I'm going to do is create a separate file within our project, just a plain Python file, where I can write out this example explicitly and then run it from the command line so we see exactly what's going on. So here, I'm going to create a file called `playground.py`.

**[02:37]** It's just going to be a Python playground. And I'm going to run this file manually using `uv`. So let me open up my terminal directly within VS Code. Here, I can do Terminal, New Terminal, and drag this over here on the right-hand side. And there we go. So for example, let's say that we have a function. I'm going to violate the traditional Python rules of having a snake case name.

**[02:59]** Let's assume that our function is called `QueryParameterConstraint`. And to this function, I'm going to provide two parameters. Let's say `min_length`, which will be of type `int`, and will have a default argument of zero, and say a second parameter of `max_length`, which is going to also be an integer and have a default argument of 50. And here in the body of the `QueryParameterConstraint` function, I'm going to return a dictionary that simply collects those two parameters together as key value pairs.

**[03:28]** So here, I can have something like a `min_length` key set to the `min_length` argument or parameter. And similarly, I'm going to have a `max_length` key set to the `max_length` value or argument. This is just a basic function that accepts two parameters and then returns a dictionary containing them. So nothing special, but we're going to be able to attach this function or even its invocation, and thus its return value of a dictionary as that additional metadata on that `Annotated` type.

**[03:56]** So for example, down below, let's define a second function. I'm just going to call it `my_function`. In here, I want `my_function` to accept a single parameter called `value`. And then down below, all I'm going to do in the body of the function is output `value`, all right? So now let's provide an actual type for this `value` parameter.

**[04:15]** You can see right now the type checker is saying unknown. It doesn't know what `value` is, and thus it cannot perform any kind of proper type checking. So it cannot validate, for example, the methods that we invoke on `value` are indeed valid. So up above, from the `typing` module found within the Python standard library, I'm going to import the `Annotated` type with a capital A like so, `Annotated`.

**[04:38]** And here for `value`, I'm going to declare its type as being of type `Annotated`. And again, by itself, `Annotated` is not enough. We need to provide a pair of square brackets with two entries. The first entry, again, is going to be the core type, which is what `value` is going to be inferred to be. So for example, here, you'll notice if I place `str` like so, let me just save this.

**[05:00]** And right now we're still seeing a violation within VS Code, which is basically telling us that we need to provide that second entry within the square brackets representing the supplemental attached metadata. But if I hover my mouse over `value`, we can see that we are already communicating to the type checker that `value` is of type string. And so here, for example, when I place a dot, you can see the type checker now knowing that `value` is a string, knows the methods that it supports.

**[05:28]** So these are all of the available string methods, right? But the key takeaway is by itself, this is completely useless, right? Because this accomplishes nothing more than effectively this. But the purpose of `Annotated`, the benefit of it, is now we're able to attach that supplementary metadata right here as a second entry. And once again, that could be anything.

**[05:49]** It could be a string of `hello`. It can be a value of five. It can be a dictionary or a list. Or it can be something like, say, the function invocation above. Let's say we invoke `QueryParameterConstraint` and pass in sample values for `min_length` and `max_length`. Maybe we pass in 10 and 30, right? So fundamentally, this invocation, if this were running within the body of a function, would produce a dictionary with these key value pairs.

**[06:14]** So I want to show you down below that if I invoke `my_function`, let's invoke `my_function` right here, and we need to pass in a sample string for the `value` parameter, I can pass in something like `hello`. By itself, this is regular functional Python code. So here I can, for example, execute `uv run` in order to run the locally available version of Python.

**[06:35]** And I'm going to specify that I want to execute the `playground.py` file. You can see that we are running `my_function` and the code here is properly printing the value of `hello`. So this is no different compared to if we simply wrote `value` to be a `str`. But now to this parameter, to this type, we have actually attached this supplemental metadata, which is actually available to a type checker or anything that is going to be running through our program.

**[07:01]** So I can prove this to you with a little bit of some lower level code. Once again, this is getting very under the hood, but I want to show you that we're going to be able to access this information, this supplemental data, this additional value or object through runtime code. So for example, here, also from the `typing` module, I'm going to import a function called `get_type_hints`.

**[07:23]** Usually you're not going to need a function like this whenever you're writing regular Python code, but if say you're writing a Python library and you need to do extensive work with types, you may use a function like this. I want to show you here that we can invoke the `get_type_hints` function and to it we can pass in a sample uninvoked function like `my_function`.

**[07:44]** And then in order to make sure we can also access the additional annotations attached to it, the additional metadata that we provided, for example, right here, I can provide a parameter here of `include_extras` set to `True`. And this is effectively going to give us an object representing the type hints, basically all the information you have about the type, such as its core value, say of string, and all of the supplemental metadata that we provided with `Annotated`.

**[08:11]** So here I want to show you as well, I'm going to print. It's going to be a little bit of some gnarly syntax, but for every single function parameter here, such as `value`, I'm going to have it available here as something that I can index into in `hints`. In fact, `hints` may actually be a dictionary, but every single parameter we have here, like `value`, is available as a key on this dictionary.

**[08:34]** So I will actually access the key of `value`. And on this thing, I can access a dunder attribute called `__metadata__` with two leading underscores and two trailing underscores. This is very low level. So again, you're probably not going to need this in your regular day-to-day Python code, but I do want to show you that when I save this and I rerun the file, you're going to see, we're going to print out the additional metadata attached to the `value` parameter.

**[09:00]** And here, you can see within this tuple, here is the actual dictionary that was the return value of the `QueryParameterConstraint` function. So the key takeaway is at runtime, when the actual program runs, or when the FastAPI server runs, since that is still fundamentally a Python program, code is able to look into this type of value and pull out the associated metadata, which in our case involved the full invocation And then the metadata is actually containing the return value of this dictionary right here.

**[09:29]** The way this is going to work in FastAPI is very much like this example. You're going to be able to use `Annotated` alongside a core type and provide an additional function here. In our case, it's `QueryParameterConstraint`. And because FastAPI at runtime is going to be able to access this piece of data, it's actually going to be able to utilize it as well before the route handler runs.

**[09:51]** So in this example, what I was trying to communicate is, let's say we wanted to place some kind of constraint on the query parameter besides just a core type. A query parameter might be a string, but let's say we wanted to enforce that it had a minimum length of 10 characters and a maximum length of 30 characters.

**[10:09]** Using this kind of syntax with prebuilt functions that you're going to get from FastAPI, you're going to be able to provide them as metadata to this `Annotated` type, and FastAPI will be able at runtime to extract this and run the logic associated with it before we even get to the body of the function. So now, very much like the declaration of a type enabled FastAPI to attempt type conversion before the body of the route handler even executed, now we're going to be able to get the exact same benefits, but with even more complex validation logic.

**[10:41]** We're going to be able, for example, to validate things like string length or validate that a numeric parameter falls within a range between a lower bound and upper bound. There's all kinds of constraints or data validations that we can apply, and they're all going to utilize the same `Annotated` syntax. So again, to summarize exactly what we learned in this lesson, `Annotated` is a special type belonging to the Python standard library.

**[11:06]** It exists outside of FastAPI, but is used extensively by FastAPI. The very first entry within the square brackets is the most important detail because that is going to be the fundamental type that is attached to the corresponding parameter for which you declare `Annotated`. So `value` is still fundamentally a string, but now because we can attach additional metadata that FastAPI can utilize, the second entry within the `Annotated` square brackets is usually going to be some function from FastAPI that will allow us to perform additional validation.

**[11:38]** Just like we see here, whenever the FastAPI server starts up, FastAPI is going to run logic like this in its internal code to get all of the complementary metadata, to get all of this information from every route handler's function parameters, and thus be able to know for this given execution, whenever this route handler executes, I need to perform additional validation.

**[11:59]** I'm going to have information about that validation through the metadata that is provided to the `Annotated` parameter. So again, under the hood, the `Annotated` type is pretty complex. It's very self-reflective and mostly used by library developers, but the key takeaway here is we're going to be using this syntax a lot of times throughout the course, and once you practice with it a few times, you're going to see the immediate benefits.

**[12:24]** This is the type, and this is usually going to be some constraint that we attach to the type, but what it is fundamentally is just a piece of metadata that we are associating with this complete type, with the string right here. All right, so that is the `Annotated` type from the Python standard library. that is built into Python called `Annotated`.

## 34. The Query Type

*Unknown Instructor*

[Open the lecture](https://www.udemy.com/course/fast-api-masterclass/learn/lecture/57020501#overview)

### Transcript

**[00:00]** So now that we have a better understanding of the `Annotated` type, let's use it within the definition of our `get_rooms` route handler in order to add some additional constraints to our two query parameters. So let's scroll up to the top of the file, and I'll begin by importing from the typing module within the Python Standard Library the `Annotated` type like so. And when I save this, Ruff is going to drag that import to the very top because it's going to prioritize native Python modules from the Standard Library above third-party libraries like FastAPI.

**[00:31]** And in addition, I'm also going to import a function called `Query` from FastAPI with a capital Q. I can click into here, and you can see it is a function. And this is very similar to the constraint function that we wrote in the previous lesson. So as I scroll down here, you're going to see there's going to be a whole bunch of ways that we can customize the validations that we apply to a query parameter. So for example, we're going to have `gt` for greater than. That is applicable to numeric values coming in through our query params. We're going to have less than, less than or equal to.

**[01:04]** Here we're going to see `min_length` and `max_length`, which are going to apply to strings and allow us to define the minimum number of characters and the maximum number of characters that the query string can provide. We're going to be able to define these validations, these constraints, by invoking the `Query` function and taking the return value and providing it as that specified metadata, which will be the second value within these square brackets after `Annotated`. So back within `main.py`, let's scroll down. And here, let's begin with our search term. So here, what I'm going to do is I'm going to wrap the types themselves, string or `None`, within `Annotated`. So I'll write that and provide my square brackets. And I'm still going to provide a default argument of `None` here. So notice the syntax here is `Annotated`, square brackets, and then we're assigning the default argument of `None`. And here we see the exact same violation from the type checker, which is string or `None` is totally valid to provide as the first value within the `Annotated` square brackets. And now FastAPI and Python know that `search`, the parameter, can be either a string or `None`. But now, in order to use `Annotated`, we also need to provide a second value within those square brackets, indicating the attached piece of metadata. And again, in the context of FastAPI, this attached metadata can help us define additional constraints. FastAPI is welcome to access this additional metadata, this supplementary information at runtime.

**[02:29]** In fact, it does so when the application starts up. And it's going to apply all that validation logic before the route handler runs. So here, for example, I'm going to invoke that `Query` function that we imported up above. And here I'm going to utilize those exact same parameters we saw a moment ago to define some additional constraints. We are using `Query` because we are specifying that these validations should apply to a query parameter, and FastAPI will make the association that the `search` parameter flowing into the `get_rooms` function should be a query parameter that will be either string or `None`, and also have the additional constraints that we're going to apply here.

**[03:07]** So here, for example, I'm going to use that `min_length` parameter. Let's set the `min_length` here to 3. So now whenever the client provides the search query parameter, it must have at least 3 characters. And similarly, I'll provide the `max_length` parameter here to the `Query` function and designate a `max_length` of 10. I'm going to save this. And there you have it. It's a lot easier to read to Chrome. And here we can remove this `max_price` that I have.

**[03:33]** And let's provide the `search` parameter. And now let's provide a value for it that exceeds the 10-character maximum length. So I can do something like fancy apartment, which has more than 10 characters. So now notice we're going to get an error response. We can see the top-level `detail` key set to an array of the error objects. You can see right here the `type` of error is `string_too_long`. And FastAPI will again tell us that the issue or the location of it was a query parameter in comparison to something like a path parameter. More specifically, the exact query parameter `search`, you can see right here the error message is string should have at most 10 characters. So once again, the route handler hasn't even run yet. FastAPI basically intercepted the route handler. And before it even ran, it performed this additional validation, which failed, which means we're automatically going to get back an error status code as well. We can also take a look at the issue in reverse. So for example, if I provide only two characters here, let's say `fa`, now we are below the minimum length. So we're going to get a complementary error message here of string should have at least three characters. And if I quickly open up my network tab right here, and let me close this and re-execute, we can see indeed we are getting a 422, which is an Unprocessable Content error code. Once again, anything in the 400 family indicates a client mistake. But the key takeaway is we're not even running the route handler function. And this is pretty elegant because all we needed to do was use this `Annotated` type. We actually just provided a comprehensive type annotation that involved the use of this additional metadata through the `Query` function, and now we gain all this validation out of the box.

**[05:12]** And once again, because we provided a default argument of `None`, the client does not actually have to provide the `search` query parameter. If they do, and we do receive a string, then the additional validation for length will apply. But if we omit it, as I'm doing right here, then we're simply going to fall back to `None`, and that additional `Query` logic will not have to run. You can see right here we're going to get our original response of all of the apartments. All right, so that is a quick introduction to using `Annotated` alongside the `Query` function to make adjustments or constraints or validations upon query parameters. And you're going to notice this pattern consistently in a lot of the code that we're going to be writing. We may not only be validating query parameters, we may be validating something like path parameters or cookies or headers. But it's going to be the exact same syntax with the `Annotated` type where the first entry is going to be the actual type of the parameter, and the second entry within the square brackets is going to be some constraint or validation that FastAPI will automatically apply to that parameter before the route handler even runs.

## 35. Add Query Validations for Price

*Unknown Instructor*

[Open the lecture](https://www.udemy.com/course/fast-api-masterclass/learn/lecture/57020503#overview)

### Transcript

**[00:00]** Next up, let's practice some more with the `Annotated` type and the `Query` function. So I'd like to add two additional constraints for the `max_price` query parameter whenever it is present. So we're going to apply a lower bound and an upper bound. If you want to, you can feel free to pause the video and try to walk through the example yourself.

**[00:19]** As a reminder, you can always Command + click into the `Query` function to go into its official definition within the FastAPI library and then find the correct parameters to apply the correct constraints. All right, so with that said, let me begin here by adding the `Annotated` type. Right here, I'm going to add it around my `int` or `None` union type, like so.

**[00:40]** Square bracket here and square bracket here. We're still going to keep the default argument of `None`, making this an optional query parameter. And here, very critically, I'm going to provide my second value inside the square brackets, where I'm going to use the `Query` function, which will tell FastAPI once again that this is not only a query parameter, but one that we would like for it to add additional constraints to.

**[01:05]** And here, the complementary parameters for a numeric value are going to be `ge` for greater than or equal to. I'm going to set that to be 10. And the complementary parameter for less than or equal to is going to be `le`. And then for that, I'm going to provide a value of 10,000. As a reminder, you can always use underscores in Python to make the number a little bit easier to read.

**[01:26]** And there we have it. So let me remove my comment here and save our work. And now we have provided additional constraints to this `max_price` query parameter, which once again will also run before the body of the `get_rooms` function executes. So now let's transition back to our browser. And let's see what happens when we have an error.

**[01:46]** So right here, I'm going to provide my `max_price` query parameter. And we have a minimum value there of 10. Let's say we provide a value that is less than that, say something like 5. You can see we're going to get a similar error response, so a 422, Unprocessable Content. You could see right here for the query parameter of `max_price`, the issue is the input should be greater than or equal to 10.

**[02:09]** So once again, by providing the `Annotated` type and the `Query` function call, we are adding additional validations that are going to run before the route handler even executes. We can also observe the problem in the opposite direction. So here, instead of 5, let's provide a large value like 50,000. And now we're going to see the inverse. We are violating the upper bound of our specified range.

**[02:31]** So you can see right here, input should be less than or equal to 10,000, which is the parameter we provided to the `Query` function. All right. So that is how we use `Annotated` and `Query` to add additional constraints to our query parameters.

## 36. The AfterValidator Function

*Unknown Instructor*

[Open the lecture](https://www.udemy.com/course/fast-api-masterclass/learn/lecture/57020507#overview)

### Transcript

**[00:00]** library called Pydantic. And we can use Pydantic to validate data from numerous sources, path parameters, query parameters, cookies, headers, payloads coming from the client, and payloads being sent back to the client, and more. And Pydantic plays a significant role in many common FastAPI patterns. In fact, as you might have guessed, this query logic right here is actually utilizing Pydantic under the hood.

**[00:23]** I can show you that if I Command + click into this `Query` function, here is its definition. And if I scroll down all the way to the bottom, because there's a lot of parameters and a lot of documentation here, here is the actual implementation. It's returning this `Query` instance right here of the `Query` class. If I click into this, this is still within the FastAPI library, but it is inheriting from a class called `Param`.

**[00:47]** So I'm going to Command + click into the superclass from which `Query` is inheriting. That's going to go to the `Param` class. And the `Param` class is inheriting from the `FieldInfo` superclass. So I'm going to Command + click into that. And here, finally, you can see that this `FieldInfo` class is coming from the Pydantic data validation library.

**[01:07]** So under the hood, whenever we use `Query` or any of the complementary functions that we're going to see later on for the path, or for cookies, or for headers, they're all relying on Pydantic for the actual data validation under the hood. FastAPI is like an additional layer or wrapper around that core data validation functionality. Now, sometimes what the `Query` function or the equivalent provides us will be insufficient for custom validation logic that we may want to apply to a given parameter, let's say.

**[01:36]** So in this lesson, I want to show you how we can define some custom validation logic using a plain function. It's going to involve importing something from Pydantic for the very first time. Let's come back to the `main.py` file. And then at the very top here, I'm going to import from the Pydantic library, which is a dependency of FastAPI.

**[01:56]** So it is automatically available within this project. But I've also explicitly added it to our `pyproject.toml` file just in case FastAPI radically changes in the future and starts using a different data validation library under the hood. Pydantic should still always be available. So here, I'm going to import something called `AfterValidator`. And the way this is going to work is it's going to allow us to define a custom validation function to run after the main validator.

**[02:23]** And when I say the main validator, I mean something like `Query`, so an existing built-in FastAPI slash Pydantic validation. So the `Annotated` type that we've explored in the previous lessons is actually even more powerful than we thought. So if I scroll down here to where we're using it right here, let's say we focus on the `search` parameter, we know that the first value within square brackets is the type that will be assigned to `search`.

**[02:48]** And we know that the second argument is additional metadata. As it turns out, we can actually provide multiple sequential pieces of metadata. And FastAPI is going to run all of them in order. And it's also going to pass on the result of the previous validation into the next one. So for example, here, after this `Query`, I'm going to add another comma before the square bracket.

**[03:10]** And I'm going to employ this `AfterValidator` that we imported from Pydantic. So at this point, when this logic is going to run, and we'll talk more about how that works in just a moment, the key takeaway for now is this logic is only going to run assuming that this existing validation has already passed. So by the time the `AfterValidator` runs, we know that we're going to have a string with at least a minimum length of 3 and a maximum length of 10.

**[03:36]** So `AfterValidator` is going to run after this main validator. And what `AfterValidator` accepts is going to be a plain Python function. It's going to execute that automatically and use that function as the basis for validating another criteria. So here, I'm going to define a function. We're going to declare up above in just a moment. But I'm going to call my function `fail_if_funny`.

**[03:58]** And then up above, I'm going to declare that function right here. We're going to call it `fail_if_funny`, like so. So the way this works is after the validation of the length, we're going to then pass on the search term, this string, into this `fail_if_funny` function automatically. That's what `AfterValidator` is going to do for us. So here, I can define a parameter called `search`.

**[04:20]** That's going to be a string. It doesn't have to be the exact same name as it is here. But for the sake of understanding, it just makes sense for it to be the exact same, right? The key takeaway is whatever this value is, whatever this object is, is what's automatically going to be passed in to this specified uninvoked function.

**[04:39]** And here, the way this works is if we want the given input or value that is being passed in to pass validation, we simply have to return it back. In the same way that `Query` is fundamentally returning the search term back such that it can flow into the next validator in line, which is `fail_if_funny`, we have to employ the exact same logic.

**[04:58]** And whatever we return here is what's going to flow into the actual body of the route handler function. So here, ultimately, if we want our validation to pass, we want to return `search`. And if we don't want it to pass, we're going to do some kind of logical check here. And in case the validation is not met, we can raise a Python exception, i.e. an error class.

**[05:19]** And if we do that, then once again, we're effectively going to terminate right here because validation will fail for our own custom validation logic. And thus, the body of the `get_rooms` route handler will never run. And instead, FastAPI and Pydantic will automatically return the error back to the client. Let's say we define some very silly logic here, some business logic that we can capture within plain Python code.

**[05:43]** Let's say that if our search term includes the substring `lol`, if the user is searching for something silly, let's say that's considered a data violation. We don't want to allow that within our API. So here, I'm going to check if the string `lol` is found in the search term. I do not want to return down below because that would indicate the validation is passed.

**[06:04]** So here, I'm going to raise any Python error I want. Let's do something like a `ValueError`. And I can provide a custom error message like "No funny business allowed." And that's all there is to it. So once again, to our `Annotated` type right here, we provide a sequential validator after the main one, like `Query`. And Pydantic will automatically invoke `fail_if_funny` with the return value of `Query` right here, which has validated these checks right here for length.

**[06:31]** It's going to flow into here. If the term `lol` is found, we're going to raise an exception early, thus terminating the request, or more specifically, making the server return back an error code to the client. Otherwise, if we return `search` back, now the search term is going to enter the function body, and the rest of the route handler logic will execute.

**[06:51]** So now, we can define custom business logic within plain Python code within our domain for any given query parameter or any other source of data that is going to be flowing into a given endpoint. So now, we can take a look at how this works within the browser. So let's head back to Chrome. And here, once again, we're going to provide our `search` query parameter.

**[07:12]** And we can provide, for example, just a string of `lol`. You can see right here, it's going to pass the length check because it has three characters that is greater than or equal to the minimum. But then, it's going to run into the `fail_if_funny` function. And there, it's going to fail. And you're going to see the custom message here, which is coming from what we specified, is going to be "Value error, No funny business allowed."

**[07:37]** And this shape of this error response, in other words, the properties and the top-level attributes like `detail` being set to an array, is the exact same that we would get with any other Pydantic built-in validation. But now, we are defining our own custom after validation to run after the main Pydantic check. So this is how we can define, basically, custom logic per every query parameter.

**[07:59]** But more importantly, it's not just applicable to that exact construct. It really is applicable to any kind of logic flowing into your backend. So for example, you could certainly apply this to something like a path parameter, or a cookie, or a header. We're going to see all of those examples a little bit later on in the course.

**[08:18]** So that is the `AfterValidator` construct, once again, coming from Pydantic.

## 37. The title and description Parameters

*Unknown Instructor*

[Open the lecture](https://www.udemy.com/course/fast-api-masterclass/learn/lecture/57020515#overview)

### Transcript

**[00:00]** We can pass additional arguments to the `Query` function So for example, here, I'm going to add a parameter of `title`. And this is not actually going to formally appear on the Swagger docs, but it will appear in the generated JSON that Swagger can generate depicting your API. So for example, here, I can provide a title for this specific field.

**[00:21]** I can call this query parameter something like "Search term." And as a better example, there's an additional parameter that I can provide here called `description`. And this one will actually appear in the documentation that is generated. And I could say something like "Provide a keyword to look for within the room's title," something like that. Let's save that and have Ruff format it nicely.

**[00:45]** And now notice that if I navigate to my docs, so back within Chrome, I'm going to go to `/docs`. And now if I expand the Get Rooms endpoint, you're going to notice that these additional parameters are going to appear. And these are coming, once again, directly from our `Query` parameters. And you can also see the constraints that we applied using those parameters are also going to be present here.

**[01:09]** So we can see the maximum and minimum value for price and also the minimum and maximum length for the search term. And in addition, here is the exact description that we provided, "Provide a keyword to look for within the room's title." So now, of course, if your API is publicly facing, you can use these additional parameters to give your users more information on how the API is meant to be consumed.

## 38. Extracting Types to Variables

*Unknown Instructor*

[Open the lecture](https://www.udemy.com/course/fast-api-masterclass/learn/lecture/57020523#overview)

### Transcript

**[00:00]** One of the most acclaimed features of FastAPI is how it uses Pydantic to enable reusability across different route handler functions. So for example, we are not limited to using a query validator like this one in just this endpoint. We can actually extract it to a separate external variable and then reuse that variable across multiple route handler functions.

**[00:19]** And I want to show this to you in this lesson. So for the sake of example, let's say that our product manager comes to us and asks us to define a new route on our API. It's going to be called `/rooms/mansions`. And it's basically going to be identical to the `/rooms` endpoint, except it's going to filter from a more prestigious selected collection of rooms, let's say, the mansions on our platform.

**[00:41]** So let's copy and paste this route we have, the complete route handler logic down below. And again, we have to paste it above this one right here so that the mansions endpoint is not matched by `room_id` right here. So I'm going to copy and paste the exact function I have above. We're going to change the endpoint here from `/rooms` to `/rooms/mansions`.

**[01:01]** And then of course, we also have to update the Python function as well in order for it to have a distinct name. So here we'll call this `get_mansions`. And just for the sake of example, to keep it simple, we could pretend that the only difference between this endpoint and the one above is here the starting result set that we are filtering from can only include something like the `house`.

**[01:22]** We can pretend that this is our mansion. It's like a prestigious exclusive collection of rooms to look within. But otherwise, the endpoint is the exact same. And our product manager wants to ensure that it's going to support the exact same query parameters, such as `max_price` and `search`. So the major problem that we can see right now, of course, is that this logic is duplicated across both of our endpoints.

**[01:45]** So for example, if tomorrow the business decides that we want the minimum length to be four, we would have to update it in two places instead of one. So what we can do is extract this logic right here, this complete validation to its own separate variable. So let's copy and paste everything we have here. We're going to walk through a few different ways that we can extract this logic throughout this lesson.

**[02:08]** We're going to begin with just this `Query` call right here, the entire invocation. I'm going to paste it above all of my routes just to make sure that there is a separation between the actual route handlers and my complementary variables up above. So here, I'm going to create a variable called `search_query_validation`. The name is entirely up to us.

**[02:27]** In here, I'm going to paste the contents from down below. You have to be very careful here. Make sure you remove this comma right here. And then we can save. And now we can see we have the proper variable declaration assigned to the return value of the `Query` function call. And this is basically what FastAPI is doing automatically for us.

**[02:46]** Whenever it initializes the application, that sees this kind of metadata in the `Annotated` type. We're also welcome to directly call this function right here within the file. Since I'm here, I'm also going to take this opportunity to drag this `fail_if_funny` function up a little bit. I just want all of my route handlers to be arranged and sequenced down below like so.

**[03:06]** And then we can actually apply the exact same logic for our `AfterValidator` function down below as well. So I'm going to scroll down. It doesn't matter which endpoint we choose, precisely because they are declaring the exact same validations. So let me copy this line right here. I'm going to make sure to omit the comma. And then up above, I'm going to declare here a variable called `search_humor_ban_validation`.

**[03:29]** Once again, the name is totally arbitrary. But I'm going to assign it to the return value of `AfterValidator`, which is going to rely on the `fail_if_funny` function up above. So now that I have these helper variables, I, of course, am welcome to use them and reuse them across both of our endpoints. Let's scroll down here, beginning with rooms.

**[03:48]** So now, instead of this logic right here, we have this exact same `Query` functionality, this validation, this constraint captured up above with the `search_query_validation` variable. So I'm simply going to write `search_query_validation`, place a comma. And we've now replaced all that complexity with the reusable variable above. I can apply the exact same logic for this `AfterValidator`. It still has to come second in line because we want this validation to happen after the one above.

**[04:15]** We are welcome to reuse the variable up above, which is called `search_humor_ban_validation`, like so. And now you can see the code becomes a little bit easier to parse because it's not stretched out across as many lines. And now here is the key takeaway. We gain the benefits of reusability because we can apply the exact same logic to the `get_mansions` function down below.

**[04:36]** So let's scroll down and apply the exact same refactor. Instead of manually declaring this `Query` inline, I'm going to reuse the `search_query_validation` variable from above. And similarly, instead of declaring `AfterValidator` inline, I'm going to use the `search_humor_ban_validation`. And now both these two endpoints, `/rooms` and `/rooms/mansions`, are employing the exact same query parameters with the exact same validations and constraints applied to them.

**[05:02]** We, of course, can validate this within the browser. So let's head back to Chrome. Here I am. And here we can apply the query parameter, the question mark. Let's say we start with something like the search term. Let's provide a super long search term that's going to stretch above the 10-character limit. So for example, I could do something like `superawesome`.

**[05:22]** And you'll notice we're going to get the error because the string should have at most 10 characters. But here's the magic. I'm also going to change the endpoint here to be `/rooms/mansions`. This is the new route that we defined in this lesson. And now we get the exact same validation and the exact same error message, right? We also, of course, get the `AfterValidator` working in the exact same way across both endpoints.

**[05:45]** So if I provide something like `lolcat`, you can see right here we're going to get the value error. This is coming from the `AfterValidator`, which now, once again, is isolated to a reusable variable and validation up above. So let's take this example one step further. I'm going to transition back to VS Code. And now what I'm going to do is I'm actually going to extract the complete `Annotated` value here, this value, not including the default argument because that is traditional Python default argument assignment syntax.

**[06:14]** But I can actually take the complete `Annotated` type, including everything within the square brackets, and assign that to its own separate variable as well. So here I'm going to copy this segment right here, starting with `Annotated` and ending with the final closing square bracket. Let's copy that. And then up above, below all of these declarations, because I'm going to need them, I'm going to paste what I have from down below.

**[06:38]** And I'm going to assign this to a variable. I'm going to keep this one capital, just to make sure we distinguish it as a more kind of important construct. Although, of course, you're welcome to use whatever naming scheme you want. But I'm going to call this `SearchQuery` to reflect that it is a query parameter for the search term.

**[06:56]** And now notice on the right-hand side, we're using the `Annotated` type from Python. assign the type of `SearchQuery` to will fundamentally be either a string or `None`. But in addition, it's going to have this constraint, which is the constraints right here for length. And then after that, it's also going to rerun this logic, which is going to reuse `fail_if_funny` to check this custom business logic.

**[07:18]** And all of that complexity of these two validations and the type being either string or `None` is captured within this single `Annotated` annotation. So now you can think of `SearchQuery` as effectively a type representing string or `None`. Remember, you always have to focus on whatever is the first value within these square brackets. Everything afterwards is like supplemental metadata that is doing additional work for you at runtime.

**[07:42]** But this is fundamentally a type. So now let's copy `SearchQuery`. And down below, here for `search`, I'm going to remove everything. And I'm going to assign the type as `SearchQuery`. Once again, I still need to provide `None`, because that is actually the default argument at runtime that says, if the `SearchQuery` parameter is not provided, fall back to `None`.

**[08:02]** But I can reuse `SearchQuery` here. And then down below, we're going to use the exact same logic. I'm going to replace all of this with `SearchQuery`. Let's save this and transition back to the browser. And the result is going to be the exact same. Here, for example, is `lolcat` returning the exact same response. The key takeaway here is that the behavior has not changed.

**[08:23]** But we have performed a very significant refactor. We were able to now reuse the exact same validation functionality across multiple route handlers by extracting the contents, not just the actual `Query` function calls, but literally the `Annotated` type declaration as well to its own complementary variable. You can almost think of that `SearchQuery` variable as basically a variable for a type.

**[08:45]** It is declaring a type of string or `None` fundamentally. But there's so much complexity attached to it. But the beautiful part about that complexity now is that it is isolated to a single declaration. You don't have to copy and paste it across multiple different route handlers. We are declaring that whatever we

## 39. Use Pydantic Model for Query Parameters

*Unknown Instructor*

[Open the lecture](https://www.udemy.com/course/fast-api-masterclass/learn/lecture/57020539#overview)

### Transcript

**[00:00]** So, looking at our code right now, I'd say that it's in much better shape than it was a lesson ago. There is a lot more reusability. And there may be one more additional opportunity to refactor here, and that would be, say, extracting this `Annotated` type declaration to its own separate variable, and that would fix the problem of the duplication right here.

**[00:20]** But I want to take a moment to talk about potentially a larger problem that may emerge as the number of endpoints increases and also the number of query parameters increases. So let's say that we see our product roadmap, and our product manager tells us that eventually we're going to have, say, 10 different endpoints. So of course, we're going to have `/rooms` and then `/rooms/mansions`, and maybe after that, we're going to have, say, `/rooms/boats` and `/rooms/firehouses`, whatever.

**[00:47]** Say we have 10 different unique routes that are going to be performing their own filtering, and we want all of them to support the exact same query parameters. And let's say that the number of query parameters are also going to expand significantly. Maybe we're going to have 10 different query parameters. Maybe there's going to be things for price and length of stay and bedrooms and bathrooms and all that stuff.

**[01:10]** Well, the problem is that even if we declare separate variables like `SearchQuery` for each one of those query parameters, we would still have to declare each one of them as an independent function parameter for each one of those route handlers, right? So for example, in `get_rooms`, we would need to declare 10 different query parameters, each one relying on a reusable variable, and then we would have to duplicate that logic across 10 different endpoints, right?

**[01:36]** So the graceful refactor here is to be able to capture all of these related parameters within a single parameter, within a single value. And the way that we do that is by extracting it to a singular object. That is a very common design pattern or refactor when you have multiple pieces of associated data, rather than passing them all in as sequential parameters, you gather them up or collect them within a single object.

**[01:59]** Because a single object, a single type, can just be the type for one parameter. And that way, all of our 10 different endpoints can simply declare one parameter that will be an object representing all of our potential query parameters in one. The question is, how do we capture all of these query parameters within a single object? Because where the complexity or the challenge lies is, we don't just need the connection between all of these query parameters and their data types, like string or number.

**[02:27]** We also need all of the validations that we've seen, things like the minimum string length or the maximum numeric value, right? All of the things that we're getting here with `Query`, we need that captured for each field, for each piece of data that we're going to collect in this eventual object that we're going to create. So for that, we're going to utilize a construct from Pydantic, which is `BaseModel`.

**[02:50]** `BaseModel` is basically a superclass that our Python class is going to inherit from. It's going to enable us to define a class representing an object that's going to store multiple fields or attributes, each one that's going to have its own set of custom validations. Basically, we're going to extract the logic that we see right here and the logic that we see right here into a singular class definition.

**[03:12]** That class definition is not going to know anything about its usage for query parameters specifically. Rather, it's just going to know about a field called `max_price` and a field called `search`, and then it can be reused as often as we want it to, in as many places as we want it to as well. So this construct of this `BaseModel` class that we're about to define is a Pydantic-specific feature.

**[03:34]** We're just going to utilize it within FastAPI. The Pydantic library excels at data validation, but it's not coupled to FastAPI. It can perform validation on any kind of data that you want in many different domains, not just back-end development. As always, once we write the code, I think the benefit is going to become a lot more clear.

**[03:53]** So let's scroll up here. We already have an import from the Pydantic library, and that is going to be our `AfterValidator` right here. We're actually going to end up removing this when we perform this refactor. Let's delete it right here. We're going to import three constructs from the Pydantic data validation library. The first one is going to be that critical `BaseModel` class.

**[04:14]** The next one is going to be a `Field` export, which is technically a function. We can think of it like a class. And a field just represents one attribute or one piece of data that is going to live on our model. And again, our model is just a class or an object representing a collection of related pieces of information.

**[04:32]** And then the third thing we're going to need is called `field_validator`, which is another function. We'll take a look at that in just a moment. So let's scroll down here. And my goal will be to replace everything we have right here, right here, as well as the construct we have right here, the `max_price`, and capture all of that information within just a single class. All right?

**[04:53]** So up above, let's declare a class. This is regular Python syntax. And I'm going to call my class `RoomQueryParams`. The name is entirely up to us. And the reason I'm not just calling it `QueryParams` is because I can envision in a future world, once we have many different domain constructs like users or payment methods, we're not just going to have one set of query params.

**[05:14]** We may have multiple different sets of query params, depending on what resource we are fetching. So I'm specifying that all of these query params are going to be related to fetching rooms. All right? Now this is just a regular Python class. Here is where the magic happens. We're going to make this class inherit from `BaseModel`. So as a reminder, whenever you place parentheses after a class name and you pass in another class, that makes this current class of `RoomQueryParams` a subclass of `BaseModel`.

**[05:42]** So it inherits all of that functionality from Pydantic's `BaseModel` class. The way the syntax works is, within the body of the class, we're going to declare what are called our fields. Each field is just a singular piece of data that has some corresponding validation logic attached to it. So we are going to have two total fields within our class, `max_price` and `search`.

**[06:03]** And later on, if we want 10 query parameters, we can extract them to 10 different fields within this class. Once again, this class, this juncture, doesn't know the context in which it's going to be used. It just knows that it's going to have a certain number of fields. It's going to know the validation logic to apply per field.

**[06:21]** So here, let's declare our `max_price` attribute. Once again, I'm going to provide the expected type using the regular type annotation syntax, so colon. Here, I'm going to declare that this can be an integer or `None`. And then here, I'm going to provide, as an assignment, an instantiation of that `Field` class, which is technically a function invocation. So again, `Field` here represents just a piece of data.

**[06:44]** But the beautiful part is, the parameters that we pass to `Field` are going to enable us to set those validations. In fact, under the hood, what something like `Query` is utilizing is actually the exact same `Field` functionality we see here. So all of these parameters that we see right here are actually passable to `Field`. Because what `Query` is doing is actually utilizing Pydantic's `Field` under the hood.

**[07:07]** It's just adding the additional logic to tell FastAPI that this validation applies to a query parameter. Here, we're sort of decoupled from query parameters. We're just declaring the logic of fields that have their own respective validations. But the beautiful part is, all of these parameters can be declared and passed into `Query`. Here, for example, if I scroll down, all of the values we passed right here are all going to be applicable to the `Field` code up above.

**[07:33]** So what I'm going to do is copy exactly what we have here, `ge` and `le`, greater than or equal to and less than or equal to, I'm going to scroll up and paste it right here. It's fundamentally the exact same functionality. It's the exact same library. It's the exact same `Field` under the hood. FastAPI has just gracefully been hiding it or abstracting it away from us.

**[07:54]** Now, down below, as you may recall, we are using a default argument here to indicate what to provide in case the query parameter does not exist. Eventually, we're going to consolidate `max_price` and search to be just a single parameter whose type will be the class that we are defining up above, `RoomQueryParams`. But that raises an interesting question, which is, how do we model the idea of a default value or a default argument?

**[08:18]** And the way that we can capture this exact same logic within our Pydantic `BaseModel` class declaration is providing an additional parameter to `Field`, which is `default`. So I'm going to scroll up. And here, I'm going to provide `default` set to `None`. So what we are saying here is we have a field or a piece of information, an attribute that's going to live on this object called `max_price`.

**[08:40]** And if for some reason, Pydantic does not receive a concrete value of the integer type to play the role of `max_price`, in other words, if this field or piece of data does not exist, Pydantic can then fall back to a default argument of `None`, which is also captured as a possible type for the `max_price` attribute or field right here.

**[08:59]** It's the exact same logic that we were declaring up above. We're now just capturing these fields within a single class definition. So now we're going to apply the exact same logic for our `search` query param. We're going to say that that `search` field is going to have a type of string or `None`. And once again, on the right-hand side of an equal sign, we're going to invoke that `Field` function.

**[09:21]** And the reason we do this is because here, we can provide additional validations just for this field, just for `search`. And once again, here's the beautiful part. We can copy and paste this logic right here directly as the parameters to `Field`. That's exactly what FastAPI was doing under the hood anyway. And once again, here, I'll provide a `default` set to `None` so that if the class instance does not have a value of `search` for some reason, it's going to fall back to `None`, right, rather than applying this kind of validation logic, which will only apply in case it has a string value for the `search` field.

**[09:55]** So now we have nicely captured two related pieces of data, `max_price` and `search` within one class. The only functionality that is left to emulate is this one right here. We have a custom bit of business logic defined within `fail_if_funny` that is attached to `AfterValidator`, which is going to run after the initial validation of the search text. And so I'm going to just write the code up above, but this is how we emulate the exact same logic here within this class definition.

**[10:22]** I'm going to utilize the `field_validator` that we imported up above, and this is actually going to be decorator syntax. So I'm going to apply an `@` sign and then write `field_validator`. We're going to invoke that function. It's going to return a decorator. And what we provide as an argument here is a string with the field that we want to attach additional validation to.

**[10:43]** So here, this can either be a string of `max_price` or `search`, and I want to apply this additional validation to the `search` field. So again, this name right here must be a valid field declared up above. In addition, this is actually going to be a class method, which means a method that we define on the actual `RoomQueryParams` class rather than an instance of the class.

**[11:04]** So I also need to apply the additional decorator here of `@classmethod`. And then we're going to be able to declare a function that's basically going to do the exact same thing as `fail_if_funny`. So actually, we can copy, in fact, let's even cut it, this logic right here and paste it here directly below `@classmethod`. I need to make sure to indent this, and there's a couple things we need to modify here just to make this work.

**[11:28]** So the way that a class method definition works in Python is the very first argument the method is going to receive is actually the class itself, which we don't specifically need, but that is just the way that Python is built. So here I'll provide an additional parameter of `cls`, which is short for class. We don't actually need it for the execution of the function's logic, but we need it to accommodate the syntax for a class method.

**[11:52]** And after that, we can actually have our `search` parameter here, and that is going to have the exact same logic applied to it here. If we want to, we can even be more explicit here and say that this function will return a type of string. And once again, as a reminder, we are returning the original parameter as a return value in order to indicate that we have passed validation.

**[12:13]** So basically what this is doing is the exact same thing that `AfterValidator` was doing for us previously. After the initial validation is complete, which consists of all of these requirements, then for the search field, we're going to run an additional validator called `fail_if_funny`. We're going to raise an error if `lol` is contained, otherwise we're going to return the search term, which indicates that it has passed validation.

**[12:37]** So now we have our Pydantic model, in other words, our data validation model complete, and now we are welcome to reuse it across multiple endpoints. In addition, what we can do is remove all of this code right here, because now it's fully captured within the Pydantic data model class up above. So I'm going to remove all of this, and we can remove the comment right here.

**[12:58]** And now as mentioned, we're no longer going to have two distinct parameters, we're just going to have one, which is going to represent all of our query params. So here, let's remove these two parameters, and I'm going to call my single parameter `params`. And here, I'm actually once again going to use my `Annotated` type, like so. Remember, the very first value you place within the square brackets indicates the type that `params` is going to be.

**[13:23]** What `params` is going to be is an object that is of this type right here. It's going to be a `RoomQueryParams` concrete instance, an object made from this class, and that object is going to have attributes for `max_price` and search that have had all of these validations already applied to them by the time the route handler function runs.

**[13:42]** So to reiterate, what's happening here is the exact same pattern, the exact same mental model that we've seen in all the previous lessons in this section, we're now just encapsulating or capturing all of those query parameters within a single place, within the single class. So here, `params` is going to be an object of type `RoomQueryParams`. And here's why we need `Annotated`.

**[14:03]** For my second entry here, which is going to be the metadata, I'm actually once again going to use that `Query` function from FastAPI. So once again, I'll provide it and then invoke it here as well, like so. Now let's explain why exactly we need to do this. So again, to reiterate, whenever we declare this `RoomQueryParams` Pydantic model, it knows nothing about FastAPI.

**[14:24]** It's just a plain Python class that inherits from `BaseModel` that knows that it has two pieces of information that it needs to provide individual validations for. By providing `Annotated` and `Query` here, we are saying, more specifically, that data, that object consisting of those two data points is going to come from our query parameters. And the reason we need to declare that is to distinguish it from any other data source.

**[14:48]** Because maybe we have, say, a payload being sent from the client in the body, or maybe we have cookies, or maybe we have headers. There's many different ways that an input on our server can receive data, right? It may not always be query parameters. This syntax right here communicates to FastAPI that all of this information can be found within the query parameters.

**[15:08]** So now FastAPI is going to look for the two query parameters it receives. It's going to instantiate an instance of this class, passing in the price and passing in the search term. And the class, or pydantic, in other words, is going to perform all of that validation and trigger errors if any validation fails. So once again, by the time `get_rooms` executes, `params` is going to be an object that's going to store those two fields, and they've all been valid.

**[15:34]** Now, the only reason we're seeing violations here, again, is because these parameters no longer exist, but they are going to be available as attributes upon the `params` object representing a `RoomQueryParams` instance. So here, instead of `max_price`, I'm going to refer to `params`. And then here, it's no longer a dictionary. It's an object. So the way that we can access an attribute on an object is with the dot syntax.

**[15:57]** And now we're going to be able to access `max_price`, and you can see our type checker understands this integer or `None`, which is coming from this definition right here. And once again, at this point, this validation has already run. So down below, we can replace this with `params.max_price`. Right here, we can replace this with `params.search`. We can replace this with `params.search.lower`.

**[16:19]** And now we can perform the exact same refactor for getMansions. And notice, once again, if we had 10 different parameters, the complexity that this would involve would be updating all of them, right? Even if we had the exact same reusable variables, we'd have 10 different parameters for each function. Now we can very elegantly have this exact same syntax, because these are also going to be data points that are retrieved from the query parameters.

**[16:44]** So I'm going to declare a `params` parameter, and we're going to communicate to FastAPI that the data to populate this object and all of its validations is going to come from the query parameters. And now we can update the code right here as well. So we're going to say if `params.max_price`, and here we're going to do `params.max_price`.

**[17:03]** This is going to be `params.search`, and finally `params.search`. And now all of the validation logic for all of the shared reusable query parameters are captured in just one single class. So tomorrow, if we decide we need eight more query parameters, and we want them all to We can now declare all of that logic right here in a singular place with custom validations per attribute, per field, per piece of information, and all of that would cascade and be reusable across all of those functions or route handlers down below.

**[17:32]** So once again, we can navigate quickly to our browser just to make sure everything's working. Here's our original endpoint of `/rooms/mansions`. It's working just fine. Here we're going to call `/rooms`. Let's provide a search key of something like bedroom. You can see everything is working as expected. And in addition, if we navigate to our Swagger docs, let's see if they have updated as well.

**[17:54]** So `localhost:8000/docs`, you can see right here, if I expand this, FastAPI is once again going to be able to parse all of the relative parts of the Pydantic `BaseModel`, the validation class, in other words. So we're going to see the exact same result here in the documentation based on the fields that we declared within our Pydantic class. All right.

**[18:14]** So this lesson was more of a design pattern lesson, more of an architecture lesson. We can see now how FastAPI gracefully enables reusability and how it relies on Pydantic under the hood, and now how we can employ Pydantic in our own construction of custom classes, custom objects that contain related pieces of information with custom validation for both.

**[18:34]** So I apologize for the lesson length here, but hopefully it was a fun one. With that, I will see you in the next lesson.

## 40. One More Optimization

*Unknown Instructor*

[Open the lecture](https://www.udemy.com/course/fast-api-masterclass/learn/lecture/57020543#overview)

### Transcript

**[00:00]** In this lesson, I want to add one more detail to our `RoomQueryParams` Pydantic model that will allow us to reduce some of the code in both our `get_rooms` and `get_mansions` function. So Pydantic is, of course, a data validation library. And usually, when we think of the word validate, we mean confirming that something is true, right? So our validations may guarantee that we have a minimum length, for example, or a value that is greater than or equal to a certain number.

**[00:28]** But part of the secondary definition of validation within the Pydantic community is transformation. So Pydantic cannot only confirm the data fits a specific shape, but also mold it or contort it in order to fit that desired shape. So notice that within our function bodies here, whenever we are dealing with a `search` parameter, we are calling the `lower` method just to normalize the text, just in case the client sends us, say, bed in all uppercase.

**[00:55]** We want to make sure that we lowercase it before we perform the inclusion search within the actual room name. Wouldn't it be great if this `search` attribute was already lowercased by the time it arrived within this route handler or this route handler? We can accomplish this using Pydantic. So at the very top, let's go back to where we are importing from the library.

**[01:16]** And here, I'm going to add one more import. And it is called `StringConstraints`. So now we want to add a constraint on a piece of text, on a string. So down below here, it's going to be an interesting expansion of all of the syntax options that we've seen so far. We can't actually use that `StringConstraints` class right here for the field.

**[01:37]** But what we can do is make this data type `Annotated`. It's going to be the exact same syntax that we've seen for FastAPI, but now we're going to apply it within Pydantic. So here, we're going to add `Annotated` around this type. And remember, the first entry within the square brackets is the fundamental data type. So search is going to be either a string or Python's `None` object.

**[01:59]** And then for the second value here, representing the metadata, that is where we're going to provide an instance of the `StringConstraints` class. And here, the parameters that the class instantiation expects are going to offer ways to automatically contort or shape or modify that string. For example, there's going to be a nice, convenient `to_lower` parameter and `to_upper` as well as the complement.

**[02:23]** And as you might guess, once we provide `True` here, Pydantic will automatically lowercase the contents of the string corresponding to this `search` piece of data. Once again, at this juncture, it is fully decoupled from being used as a validator for query parameters, but it can be used in that context. It can also be used in any other context for any other shape of data or any other payload coming from any source, as long as it has a `search` name.

**[02:50]** So in addition to providing all of these validations right here, it's now automatically going to coerce or convert the string to be in lowercase. That means by the time that this logic right here runs, because this is running after the `RoomQueryParams` instantiation, and we have told FastAPI that this object should be constructed in here, this `search` field, this `search` attribute, will already be in lowercase.

**[03:15]** So now we no longer need this bit of code right here. Cleaning that up. And similarly down below, we no longer need this bit of code right here. And once again, this is not changing any of the functionality, because we were already lowercasing this across both of the route handlers. But now we do not need to do it in both of those places.

**[03:35]** It is gracefully handled in just one area of the code within our Pydantic class. So now we can transition quickly to the browser and test this out. So here, for example, let's do a `search` query parameter set to something like bed. You can see it right here in all uppercase. And you can see it's working exactly as we expect.

**[03:54]** Even though we are providing the query parameter in all uppercase, the Pydantic model is lowercasing it. So by the time we are performing the inclusion check within either one of our route handler functions, the term of bed in lowercase is being found within these two names. And similarly, if I go to my Swagger docs at `localhost:8000/docs`, here is `/rooms`.

**[04:16]** You're going to see the exact same result under the mansions endpoint, by the way. Here, I can click Try it out. And here, for the `search` query parameter, I can provide an all caps bed value. Here, you can see the `curl` request going to the server is using bed right here in all uppercase. But regardless, we are gracefully able to react to it by lowercasing it automatically with Pydantic.

**[04:39]** So again, Pydantic is more than just validation in the traditional sense. It's also data transformation on top of it. So a pretty powerful library. from the query params, by the time that `params` arrives

## 41. The examples Parameter

*Unknown Instructor*

[Open the lecture](https://www.udemy.com/course/fast-api-masterclass/learn/lecture/57020549#overview)

### Transcript

**[00:00]** One more parameter that we can add to a field definition within a Pydantic model is `examples`. So here I'm going to add `examples` and I'm going to set equal to a list and within the list We can provide examples or in other words sample values valid values for this given field So for example, we can provide samples like 100 Similarly here I can provide `examples` as a parameter set equal to a Python list and here are some sample search terms might be, let's say, sunny bedroom and house Now currently these examples are not going to populate on the generated Swagger docs But in a future version of FastAPI this certainly can but even beyond that I do think that this is helpful for any other developers that are going to be reading your code because now they're going to have a better contextual understanding of what exactly a query parameter or any other data flowing into your server is supposed to represent. That is the `examples` parameter.

**[01:04]** Once again, you can provide it on any field within a Pydantic data model.

## 42. Using Tags to Group Routes

*Unknown Instructor*

[Open the lecture](https://www.udemy.com/course/fast-api-masterclass/learn/lecture/57020553#overview)

### Transcript

**[00:00]** Currently, if we take a look at our Swagger docs, underneath a category or section, in other words, of default. And that is because we have not provided any of them with a custom annotation that will tell Swagger how to organize or categorize these routes. So obviously, as our FastAPI expands to include dozens of routes or hundreds of routes, it's going to become much harder to identify them based on them all grouping underneath one singular default category.

**[00:26]** So we can actually set this category within our code by providing a `tags` parameter to any one of our decorators. So let's transition back to VS Code. And I'm going to scroll down here. So this root route, we can imagine that as being just a normal default route, or in other words, its own separate category. What I really want to group together right now is the three routes below, which all relate to a category of rooms.

**[00:50]** So here, for example, I can add a `tags` parameter to the actual `get` method call. And here, I can provide a list of one or more entries. And I'm going to provide an entry of `rooms` here. And I'm going to copy and paste this exact same example for the other two routes below. So here, I'm going to add it for my mansions route.

**[01:09]** And down below, I'm also going to add it for my individual route for a single room. So now, let's transition back to Chrome. You can see right now, it might require a refresh. There we go. We're now going to have a rooms header, which is coming from the exact string that we passed to `tags`. And because all of our three routes had the exact same tag, they're now all grouped under that specified category, which is rooms.

**[01:33]** You can even see it's fully collapsible. So you can hide them, expand them. And that just makes your documentation a little bit easier to browse. There's one more thing we can provide, which is a nice little description for what exactly this resource represents. And that description is going to render right here alongside the broader tag, or in other words, category.

**[01:54]** So let's transition back to VS Code one more time. And where we're actually going to provide this description is not going to be on a specific route, but rather, it's going to be an argument we pass to the FastAPI `app` instantiation. So up above, let me scroll up all the way to the top. And here is where we're actually creating or initializing the FastAPI application.

**[02:15]** And it's going to accept a parameter called `openapi_tags`, which expects a list. I'm going to declare a separate variable here to have that information, because it can be pretty expansive to write inline. So here, I'll declare a variable called `openapi_tags`. And this is going to be set equal to a list of dictionaries. And the way this works is within every dictionary, you're going to have a `name` key.

**[02:38]** And to that `name` key, you're going to provide a value that corresponds to a given tag. So we just declared a single tag of rooms. So here, I'm going to designate that for the rooms tag, I'm going to provide an additional `description` key. And so the string that we provide as the value for `description` is going to render alongside the rooms tag or category in the documentation.

**[03:00]** The reason we need this here is because this is not going to be per route. This is going to be once per the tag right here. And if you have another tag tomorrow, like users, you would add another dictionary here with the name of users and the corresponding description for that tag. So here, I can add some kind of interesting string.

**[03:19]** I can say something like operations with rooms. And maybe here, I'll provide parentheses in a description like a four-wall space that can be slept in. And it gets even more powerful than this because we can actually use special symbols to apply specific formatting to the segments of the string. For example, if we want bolding, we can use two asterisks in a row.

**[03:40]** So here, before rooms, I'm going to apply the asterisk, which is Shift + 8. I need to do it before the actual word and then after. It could also be a sequence of words. This is actually similar to Markdown formatting in case you're familiar with that. But now we're designating that we want the word rooms to be bolded.

**[03:58]** And for example, here for space, we can accomplish italics by providing an underscore instead. Once again, one to mark where we are beginning the italics and one to mark where we are ending. So here, I'm going to add it after the end of space. This is all optional. This is just in case you want to format that actual description string.

**[04:17]** And now that we have this list, I'm going to pass it in for the `openapi_tags` parameter to the FastAPI `app` instantiation. This is a parameter strictly for the Swagger docs. And I'm going to pass it the complete list up above, `openapi_tags`, save that. And now if we navigate back to the browser and refresh the page, you're going to notice it's going to match the tag of rooms with the complementary name of rooms that we had within our first dictionary.

**[04:43]** And here is the corresponding rendered content. As we can see, we even include the bolding and the italics for space as well. So that is how we can group or categorize our routes, and that is by using tags, and also how we can provide each tag with its own custom description.

## 43. Route Decorator Options

*Unknown Instructor*

[Open the lecture](https://www.udemy.com/course/fast-api-masterclass/learn/lecture/57020555#overview)

### Transcript

**[00:00]** Since we're on the topic of customizing our Swagger docs, in this lesson, I want to show you how we can modify the text that appears to the right of our endpoints on our documentation. Now, by default, what we're seeing here is actually the function name, and that name has been modified to be a little bit more readable.

**[00:17]** So what Swagger is doing is taking our snake case function name, like `get_rooms`, and basically removing the underscores and capitalizing the first letter of every word, so we get Get Rooms. We can provide a custom description here describing exactly what that endpoint is returning. So back in VS Code, let's transition to our editor. And here, for example, let's target the rooms endpoint.

**[00:39]** I'm going to provide an additional parameter here called `summary`. This will appear right at that bar for each route within Swagger, and I can provide a description like, "List all available rooms," providing a bit more clarity to future users of our API. Now, `summary` is going to be the top-level header. We can provide an even more expansive description that will appear whenever a user expands that specific route to look at all of the available parameters and documentation.

**[01:06]** So in addition to `summary`, let's provide an additional parameter here of `description`, and usually this one is meant to be a bit more detailed. So I can say something like, "Returns all rooms," and maybe some additional information like supports filtering by price and search term. This can be as detailed as you want it. It really is about helping out the end users who are going to be using your API.

**[01:28]** Another parameter that we can provide here is called `response_description`. This is getting really detailed here, but this is going to be a string describing the shape of the response. So I can say, what are you going to get in the response? You're going to get a list of rooms matching the filter criteria. Very silly, but it just goes to show how many different ways there are that we can customize these docs.

**[01:51]** And one additional parameter that I think can be helpful Let me scroll down. So let's say we decide that we no longer want to support the mansions endpoint. It was kind of silly. It's not making us any money. We want to indicate that this endpoint is deprecated, which means we are telling users it should no longer be used and can potentially be removed in a future update.

**[02:12]** So here I can provide the `deprecated` parameter and set it equal to `True`. And now let's save this and take a look at the browser. I'm going to refresh. We're going to see a whole bunch of changes. So first up here is the result of the `deprecated` change. We can see now the route name is crossed out and it appears grayed out, not drawing much attention to it.

**[02:32]** So this route still exists technically within the FastAPI application, but we're telling people you probably shouldn't use it. Similarly, here is the content from our `summary` parameter rendering right here. And if I expand this specific route to take a look at its documentation, here is where we're going to see the content from the `description` parameter that we provided for that route as well.

**[02:54]** So once again, it's up to you how much detail you want to provide, how much help you want to give your end users. They, of course, are going to have a lot of these documentation pieces automatically generated by Swagger, right? That's the beautiful part here. In combination with Pydantic, you can figure out, for example, perfect documentation for your available query parameters, for your path parameters, coming into the server, and then also being sent back to the client from the server.

**[03:21]** So you get a lot of this out of the box, but whenever you want to customize it specifically, you can always add these additional parameters. is also `deprecated`.

## 44. Section Review

*Unknown Instructor*

[Open the lecture](https://www.udemy.com/course/fast-api-masterclass/learn/lecture/57020557#overview)

### Transcript

**[00:00]** As always, let's take a few moments to review everything that we learned. In this section, we focused on query parameters and validation. So query parameters are key value pairs that are attached by the client to the end of the URL. And a server route is able to parse those key value pairs and do something with them. A very common use case is filtering a subset of records from a larger collection.

**[00:23]** So FastAPI can automatically extract the values and the query parameter keys, or the labels in other words, are going to be definable as function parameters. Once again, FastAPI is going to be able to distinguish between query parameters and path parameters based on the fact that path parameters are going to be found within the actual string declaration of the route.

**[00:45]** So whenever we have the curly braces, FastAPI knows that that parameter comes from a path parameter and anything else is assumed to be coming from a query parameter. So we are able to use the query parameter's value within the body of our route handler function. We can also provide the type annotation for the query parameter. And very much like with the path, FastAPI will attempt to coerce the data into the desired type.

**[01:09]** So all query parameters are going to arrive as strings. But if, for example, we want to cast them into an integer, FastAPI will attempt that. So by the time the body of the route handler runs, you can assume you're going to have an integer. And if the operation fails, then FastAPI will automatically return an error code and an error response as well.

**[01:30]** So query parameters can be either optional or required, and optionality is generally preferred because it makes the API endpoint a lot more flexible. Now in order to make a parameter optional, you need to give it a default argument in Python, and that represents the fallback value that Python will substitute in case the parameter is not provided a given argument.

**[01:51]** So in the case of query parameters, it is in case the client does not give us that actual key or a query parameter of a given name. So a very common value for the default argument is Python's `None` object, which represents nullness or absence. And because that is a distinctly different type, you also need to update the type annotation of the parameter to be inclusive of the possibility of `None`.

**[02:15]** So that is where we're going to use that union type, where we place a vertical pipe between all of the possibilities of the type that that parameter could be. So for example, if we have either a string or `None`, we're going to write `str`, then the vertical pipe, then `None`, and that is called a union type. The next topic we covered is Python's `Annotated` type.

**[02:36]** And to clarify, this type is part of the core Python language itself. It is not something that is part of FastAPI. But with that said, FastAPI makes extensive use of `Annotated` to allow a lot of its runtime validation for your routes. So you import the `Annotated` type from Python's `typing` module, and then for any given function parameter, you mark its type as being `Annotated`, followed by a pair of square brackets.

**[03:01]** The first entry within that square brackets is going to be the core type itself, like `str`. And then after a comma, the second entry with an `Annotated`, which is required technically, is the associated metadata. Now, in the context of FastAPI, that metadata will be some kind of validation or some kind of constraint that we're going to place on the type.

**[03:22]** And so at the point of runtime, for example, we can declare that we're going to have a parameter that is a query parameter, but also one that's going to have, say, a minimum length or a maximum length. So we gain a lot of flexibility because we can perform this validation before the body of the route handler function even starts running.

**[03:41]** So by the time the data arrives, we can rest assured that it's going to be in the expected desired shape. So in the example that we see down below, if we have a value parameter, the type of value that the type checker is going to infer is going to be `T`, but that additional argument of some validator is going to allow us to perform some additional validation on the actual value argument flowing into the function.

**[04:06]** So as one example of the kind of input that we could provide as the second entry to `Annotated`, we explore the `Query` function from FastAPI. And that tells the server that the data should be coming from the query parameter. We're still marking the exact type, say something like string or `None`, but we're also clarifying that it should be parsed from the query parameters.

**[04:28]** And furthermore, we get the advantage of being able to add additional validations and transformations. So there's nothing wrong with writing `str` or `None` if you want to perform no additional validation. But if you want to do an additional check upon the query parameter, then you do `Annotated`, you provide `Query` as the second entry within the square brackets, and then you perform whatever validations you would like.

**[04:52]** For custom validations, we also introduced the `AfterValidator` function, which we imported from Pydantic. Pydantic is a popular data validation library. And the `AfterValidator` allows us to do an additional sequential check after the initial transformation from, say, the `Query` function. So the `Query` is going to check for common things like length or a value being between a boundary.

**[05:15]** But say we wanted custom business logic that we could declare within our own custom Python function. So the `Annotated` type actually accepts any number of sequential validators after the first entry, which corresponds to the type. So after we provided `Query`, we provided `AfterValidator`, and we defined that custom `fail_if_funny` function, which allowed us to perform custom validation logic.

**[05:38]** The way the function that you pass to `AfterValidator` should work is it should return the input if it passes the validation. If it does not pass the validation, you should raise an error, some kind of Python exception within the body of the function that you pass to `AfterValidator`. And then it's going to act as one more piece of what we call middleware, essentially, one more piece of logic that runs before the actual route handler begins its execution.

**[06:05]** So this allows us once again to create reusable bits of validation, but now ones that are custom and can incorporate our own business logic within them. Now, a key feature of FastAPI is how it very gracefully enables reusability. And the way that we accomplish reusability is we can take many of these constructs, such as the `Query` that we define inline, and we can move it out of a specific route handler definition and instead assign it to a variable.

**[06:32]** And then it becomes reusable in as many route handlers as we want. In fact, we can even extract a complete custom `Annotated` type. As we saw, we extracted the `SearchQuery` type such that the `Annotated` type included both the actual type declaration of string or `None`. Then we also had the `Query` logic mandating things like a minimum length.

**[06:52]** And then we also had the `AfterValidator` logic and all of that was captured within a single variable that was then reusable within our two different route handlers that both wanted those exact same parameters and validations. Now, even with those refactors, we ran into a potentially larger problem, which is we still need to declare one route handler parameter for every query parameter that we were expecting.

**[07:16]** And that was not really a scalable approach. So the solution was to extract all of those related pieces of data to live within a single class, which became our Pydantic model. So a Pydantic model is just a Python class that inherits from the `BaseModel` superclass that we import from Pydantic. And it allows us to define these pieces of data, which are called fields, sometimes also called attributes.

**[07:39]** And each one of them could have its own set of validations. So for example, a Pydantic model can represent all of the query parameters for a sequence of endpoints. Or it can also model the shape of a payload, either coming from the client or being sent to the client. We're going to see that approach later on in the course.

**[07:58]** The key takeaway is Pydantic is a separate data validation library. And even though it's extensively used by FastAPI, it exists by itself. It just needs data that we pass it in, and it's going to be able to validate and transform the data per our requirements. So whenever we created our own Pydantic `BaseModel` to represent all of our query params for the `/rooms` endpoint, whenever we used it down below, one of the advantages was we could limit all of those query parameters to be contained within one of these Pydantic objects.

**[08:29]** And thus, we would have just a single parameter for all of them. Now, we still needed to provide the `Annotated` type and provide the actual custom Pydantic model as the first value. And then the `Query` function invocation as the second entry within the square brackets to tell FastAPI specifically that the Pydantic model should be populated by the query parameters for that given endpoint.

**[08:52]** Because again, the actual Pydantic model can be reused in many different contexts with data from different sources. It can come from query parameters, but maybe perhaps something like `max_price` or `search` may come from a totally different data source in the near future. So we need to communicate to FastAPI, please construct this Pydantic model with all of its validations running as that instance is created.

**[09:16]** But make sure to realize the data source for those fields is going to be coming from the actual query parameters. And also within the Pydantic model definition, of course, we can provide things like default values. We can also transform values. We saw an example of lowercasing the string. And there's many different additional transformations and validations that we can perform there as well.

**[09:39]** It is a very powerful data validation library. So here is just a bit more technical information about all that is required. So we create our own Python class that inherits from Pydantic's `BaseModel`. We declare class attributes. So after our colon, we enter into the class block. And for every piece of information, we just declare its name, the colon, and the type annotation like string or `None`.

**[10:02]** And then if we want to add additional validations beyond simply the type coercion, that's when we import the `Field` function from Pydantic. And we assign that attribute or that field to the invocation of `Field`. And in there, we provide our validation logic. And `Field` accepts the exact same parameters as something like the `Query` function from FastAPI. In fact, the better way to think about it is the other way around.

**[10:26]** `Query` accepts the exact same parameters as `Field` because FastAPI is itself employing Pydantic behind the scenes. So the `Query` function is a shortcut that basically says parse this data from the query parameter and then use Pydantic to add all these additional validations and transformations once you're done extracting that from the actual query parameter. Finally, we covered a bunch of different ways that we can customize the Swagger API documentation that FastAPI generates.

**[10:55]** For example, we provided the `tags` parameter to our actual `get` method calls in order to create a category or header under which we can group related routes. So by default, we're simply going to have all of our routes gathered under a category called default. But now you can start to segment or categorize the different constructs or endpoints on your API to have their own respective categories.

**[11:18]** For example, one tag might be rooms. Another might be users. Another might be payment methods. And now you can organize all of those related routes underneath the same tag. For any given route, we were also able to provide the `summary` and `description` parameters to provide information about it. We can see one of those, the summary, appears whenever the page initially loads.

**[11:40]** And the other one, description, appears whenever we expand a specific route to see all of its details. We also introduced the `deprecated` parameter. And to mark something as deprecated basically means to mark it as obsolete or out of date or expired. And we saw it had the nice visual quirk of being crossed out and grayed out, which communicates to users of your API that they should probably not be using that endpoint.

**[12:04]** And finally, we also provided the `openapi_tags` argument, which was actually to the FastAPI instantiation up top. And that allows us to provide descriptions for our tags. So now we can describe exactly what a room is or what a payment method is. Obviously, these examples are kind of contrived because we all might know. But whenever you're dealing with a complex API that may have hundreds of endpoints and hundreds of domain models, many of them similarly named, that's where this kind of documentation, all living within our code, of course, can prove super helpful.

**[12:37]** All right, that's all there is to cover in this section. We covered quite a lot. Lots of fun. And with that, I will see you in the next lesson.
