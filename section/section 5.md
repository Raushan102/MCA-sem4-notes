# Untitled Course

*Unknown Instructor*

## 45. Cookies and Headers

*Unknown Instructor*

[Open the lecture](https://www.udemy.com/course/fast-api-masterclass/learn/lecture/57022173#overview)

### Transcript

**[00:00]** Welcome to the next section of the course, which focuses on cookies and headers within FastAPI. As always, I want to make sure we explain these technical concepts at a high level before we actually practice using them within code. Specifically, with these two topics, they are very related. Let's begin with headers. A header is a key value pair that is attached to an HTTP request or a response.

**[00:23]** So a key value pair means you have an identifier and a corresponding value for that identifier, for that name. Very much like an entry within a Python dictionary, but this is now attached as supplemental information, additional metadata on top of the actual payload, either being sent to the server or being returned from the server. So headers can be sent by either the client or the server.

**[00:47]** Headers do not persist, which means it is the responsibility of either the client or the server to attach the header on every request or on every response. So a header is not kept around or preserved. Basically, it is just an additional piece of information or metadata that is attached to the request or to the response. So you can actually open up the network tab within Chrome, click on any request on any website, and below all the information about the route and the status code, you're going to see categorized all of the response headers and all of the request headers.

**[01:22]** On the left-hand side, you're going to see the name of the header, such as `content-type` or `date`. And on the right-hand side, you're going to see the complementary value for that header name, for that key, in other words. Here are two examples that you're going to see quite frequently, regardless of the website that you're visiting. So for example, from the client's perspective, the request header often includes a key called `user-agent`.

**[01:49]** In fact, it should be automatically attached by your web browser like Chrome. And the `user-agent` header communicates information about the computer making the request to the server. So for example, it might include the operating system. So here, for example, you see I have Mac OS X. It's also going to include information about the browser, such as, say, its version number or the engine upon which it is built.

**[02:14]** So the term user agent simply refers to the computer program representing a person, but the more important takeaway here is it is a piece of supplemental metadata that the client is sending to the server, and thus the server receiving this header and being able to parse it can thus take different logical steps or branching operations on the server, on the endpoint, to react to that header.

**[02:38]** So that is an example of a header on the request side. We can also attach headers on the response side. So for example, `content-type` is a header that you'll frequently see coming from the server, and `content-type` is going to communicate the type of the returned resource. So by default, FastAPI is going to return a JSON response. So if you look at the response headers, you're going to see `content-type` set to `application/json`, which tells the browser, hey, what you're getting back here is of type JSON.

**[03:09]** And then the browser can, of course, parse it appropriately. And similarly, if the server wants to send the client a CSS file, that file is going to have a complementary `content-type` header, but that value is going to be `text/css`. So this is how the server communicates additional supplemental information about the data that it is sending. The payload or the data remains the same.

**[03:33]** This is like an add-on or an extension with additional information about what the server is sending back. Now, the complement to headers are cookies, and they're very similar in that they are also a key value pair, but the major difference is the browser is automatically going to send the cookie on every request. As we mentioned earlier, headers have to be manually configured to be sent on every request.

**[03:57]** In comparison, cookies will automatically be managed by the browser. So cookies are often used for storing data like user preferences, things like the color theme, the language, the currency. And the reason we need them is because HTTP, our protocol, is fundamentally stateless. So what that means is each request is independent. It doesn't know about any previous requests.

**[04:20]** So what cookies allow us to do is to have the client send this consistent information on every request so that the server can parse a request independently and react to it. So as an example, a cookie on every request can tell the server, hey, the user is using this color theme, or hey, the user has their language set to French, or the user prefers a currency of US dollars.

**[04:43]** And because this additional metadata in the form of an automatically sent cookie is available on every single request, So fundamentally, cookies and headers serve the exact same purpose, which is providing additional information, but cookies are automatically sent on every request. And I want to dive into a bit more detail about this concept. So how does this typically work in the real world?

**[05:07]** So first, the browser is going to make a request to some server endpoint. At that point, it's going to be the server that's going to actually instruct the browser to store a given cookie. The cookie is going to have a name and a value. And from that point on, the browser will automatically attach the cookie, that key value pair, to every follow-up request being sent to the same domain.

**[05:30]** And when I use the word same domain, I simply mean the same host or the same website. So for example, Airbnb is one domain and localhost is another domain for us locally. So unlike headers, there is no manual configuration required on every request for cookies. They are automatically going to be managed by the browser, but it's actually the server that instructs the browser to continually send these cookies to continually send these key value pairs, in other words, on every follow-up request.

**[06:00]** So cookies will persist across future requests to the same domain until they expire, which basically means they become deprecated after a certain point in time, or they are manually deleted by the user, say, refreshing their browser or deleting them from the user interface. So we can think of a cookie as effectively an automated header. And technically, behind the scenes, a cookie is actually a header.

**[06:25]** So it's almost like a subcategory of header that is managed automatically by the browser. In fact, if you look at the Network tab and you look at the request headers, in other words, the headers being sent from the client to the browser, you're going to see the `cookie` name, and that is actually the cookie being sent. So cookies are sent as headers, and once again, you can think of them as automated headers, automated because the browser will automatically keep sending them to the domain until they expire.

**[06:56]** So it's important to note that there are some security concerns here, and the browser will do most of the work to ensure you have a safe experience. So for example, the browser is not going to share cookies across different domains. So cookies that Airbnb asks the browser to set will still be sent back to Airbnb, but they're not going to be sent on requests to different domains like LinkedIn.com.

**[07:20]** And similarly, the cookies that are set on LinkedIn.com from the server that are then sent back to the server by the browser on every subsequent request, those cookies will not be sent to Airbnb.com. So cookies are going to be scoped or limited to the domain on which they have been set, right? So you've probably seen the accept cookies banners on many modern websites, and that's due to various pieces of legislation in different countries, but these banners are basically asking for your permission as a user to acknowledge or consent to the fact that these cookies are being saved on your browser.

**[07:57]** So behind the scenes, you may be making a request to a server and you may not be aware that that website or server is requesting your client, your browser, to store these cookies for the future and keep sending them. And that is basically what you're agreeing to whenever you click on any of those banners, all right? So that was a quick introduction to cookies and headers.

**[08:19]** As you can see, they are very similar. They're both key value pairs that represent metadata or additional information that is going to be attached to every request or to every response to basically enhance the experience for the user as well as the server trying to parse a request, right? We're going to see how all these concepts play out in FastAPI in the section, which will also enhance our understanding of this topic.

**[08:45]** So lots of fun up ahead, and I will see you in the next lesson.

## 46. Set Cookies

*Unknown Instructor*

[Open the lecture](https://www.udemy.com/course/fast-api-masterclass/learn/lecture/57022175#overview)

### Transcript

**[00:00]** In this lesson, I want to define a new endpoint on our FastAPI server that's going to instruct the browser to store cookies for all later requests. So our client will first need to make a request to this endpoint, at which point the FastAPI server will ask the browser or the client to store certain cookies that the client will then send back on all subsequent requests.

**[00:22]** Kind of an interesting cycle, but we're going to take a look at it step by step starting in this lesson. So first things first, within `main.py`, I want to add one more import from FastAPI. It's going to be `Response`. So `Response` here is actually going to be a class from Starlette, which is the underlying library upon which FastAPI is built.

**[00:42]** It's going to represent the complete response being sent back to the client. And here, there's going to be all kinds of methods and attributes that we can customize to shape the response that we send back to the client. Now, ultimately, the actual response as far as the payload is going to be set by the return value of a route handler function.

**[01:03]** But using this `Response` object, we can configure additional details like the setting of cookies. So back in `main.py`, down below all of our routes, let's define a new route right here all the way at the bottom. So once again, I'm going to use `@app.get`. Let's define a new endpoint. The name doesn't really matter, so let's call it something like `/preferences`.

**[01:25]** And maybe this is going to be the endpoint the user hits in order to establish a preference like the color theme or the language they prefer. Now, usually, this is something you'd probably set when the user logs in. You're not typically going to hit an endpoint just for the sake of setting cookies. Rather, the client is going to hit some other endpoint that has an actual purpose.

**[01:48]** And as part of hitting that endpoint, the server will request the browser to store these cookies for later. But for now, we can stick with this somewhat contrived example. So here, as always, I'm going to add the `status_code` parameter. We can set it equal to `status.HTTP_200_OK`. And here, I'm also going to provide the `tags` parameter set to a list.

**[02:09]** Remember, `tags` is what allows the Swagger documentation to group related routes together. So here, I'm going to group this route under a new tag of `preferences`. All right, so down below, let's create a function. I'm going to give it the name of `set_preferences`. One could argue, if we are creating some kind of resource like a preference, we might want this to be a POST route.

**[02:32]** But for now, once again, we're going to be a little bit more relaxed with those requirements. Later on in the course, we will take a look at creating a POST endpoint as well. Now, we just imported that `Response` class type. And what I'm going to do here is define a parameter called `response` and set its type as being that `Response` class.

**[02:52]** So this is, once again, a special feature of FastAPI. And that is that when the server launches, FastAPI is going to analyze every function signature. Signature simply refers to the parameters that a function is defined with. And FastAPI is going to detect the parameters and their annotations and automatically perform additional runtime logic to basically provide those dependencies or requirements to you.

**[03:16]** It's the exact same pattern that we've seen with something like the `Query` function, where FastAPI was automatically able to parse content from the query parameters and apply additional validation to them before we even began the execution of the route handler, which consists of our own code. So similarly, because we declared a parameter of type `Response`, it's not the parameter name, by the way.

**[03:40]** It's the actual type here that's important. When FastAPI sees this, it knows that it needs to feed in this `response` object of this `Response` class automatically. So that's where FastAPI is pretty powerful in that it uses this feature of runtime reflection, which is basically the ability to look at your own self, self-identification, and understand the expected types of a function.

**[04:03]** And FastAPI will automatically instantiate them for you and provide them as arguments to the route handler automatically. So there is a lot of magic going on here. But now we have access to this `response` object here. So here, let's take that `response` object. This allows us to customize the response before we send it back to the client.

**[04:24]** And here, I'm going to invoke a method called `set_cookie`. And here, we're going to provide two parameters, `key` and `value`, for the cookie name and the corresponding value. So let's set one cookie called `theme`. So here, for the `key`, I'll provide `theme`. And for the value, I can provide some arbitrary value like `dark`. Maybe this is going to be our dark mode equivalent.

**[04:47]** And similarly, down below, I can invoke the `set_cookie` method one more time on the `response` object and set another key. Let's call it `language` and set a corresponding value for the language, maybe something like `en` for English. So notice that this code is living server-side within a route handler. So when the client makes a request to `/preferences`, the server, in its response, is going to ask the browser or the client to set these two cookies for future requests.

**[05:15]** So the server is going to ask the client to do something in all following requests, in all follow-up actions. But it's also important to note that the client needs to first hit this endpoint in order for this code to be triggered in order for the server to then request for the browser to store these cookies for later use.

**[05:34]** Here, after this, I'm going to return a regular Python dictionary with a message. Let's say we have a `message` key set to "Preferences updated." And I want to reiterate here that what we are returning here is the actual payload, the JSON data that we're going to see on the screen. This is supplemental metadata. It's going to be handled behind the scenes.

**[05:56]** In other words, we're not going to see anything on screen besides this returned payload. But the browser is then going to receive the instructions to set the cookies and do so. So at this point, let's save our work and transition back to our browser. And here, I'm going to open up my network tab. And let's navigate to `/preferences` and take a look.

**[06:17]** So first things first, notice that what we see here is indeed the payload returned by our `return` keyword. This is the Python dictionary translated into JSON. And here, if I go into my network tab and I refresh, we're going to see preferences right here. Here is all of the regular information we're used to. Now, what's interesting is if you look at the response headers, which correspond to the headers being sent back from the server, if I scroll down here, you're going to see two headers here called `set-cookie`.

**[06:48]** And they correspond to the two method calls that we defined within our endpoint. So this is still the request to `/preferences`. And notice using headers, using these key value pairs, the server is now asking the client, in other words, the browser, to set the following cookies. We could see `theme` being set to `dark` and `language` being set to English.

**[07:09]** So when Chrome receives this response, it's going to render the payload on screen. But it's also going to see these response headers from the server and behind the scenes react automatically. Number one, to set these cookies locally so they will be saved on your browser. We're going to prove that in just a moment. But furthermore, the browser or the client will now attach these cookies on all the follow-up requests to the same domain.

**[07:35]** So when we navigate to any other route on `localhost:8000`, it doesn't have to be `/preferences`. It can be any route whatsoever. The browser, the client, in other words, will then attach the cookies it is storing as headers back to the server. So the server instructed the browser to store something for later use. The browser is going to store it and then send it on all following requests.

**[07:58]** And that is going to be automated for you. That is the major difference between a cookie and a header. A cookie is technically a header in that it is a key value pair attached to a request. But the browser is automatically going to handle the sending of this `theme` cookie and this `language` cookie as data, as a header, to the server You also might notice this thing right here, `SameSite=Lax`.

**[08:22]** That is just a security setting that we may talk about later. For now, you don't have to worry about it. The next thing I want to show you is proof that the browser has saved these cookies so that it can send them on all following requests to the same domain, in other words, `localhost`. So here on this top-level menu, you can navigate to Application.

**[08:43]** And on the left-hand side here under Storage, you're going to see Cookies. You're going to see every single domain, in other words, every website that has saved cookies on your browser. And here, you can click on `localhost`, in this case, `localhost:8000`. And here, you're going to see the two cookies that have been set or saved in your browser.

**[09:04]** So here is `language` set to English, and here is `theme` set to `dark`. This just goes to show that these pieces of data are now persisted. They're saved within your browser. They're saved on your computer. They do have an expiration date, by the way. And so at a certain point, they will become unneeded. And the user will have to navigate back to a route, like `/preferences`, to reset them again.

**[09:28]** But now they are persisted. So on any following request to `localhost`, your browser will automatically send these cookies as headers to that domain, to the server, where the server can then read them again and use them. And again, the reason we need this cycle is because HTTP is stateless. So every request is independent. It doesn't know anything about previous requests.

**[09:50]** So we need some way to provide information to provide context on every single request. And cookies offer an automated solution for that because the browser knows to automatically send these cookies, these key value pairs, these supplementary pieces of information as metadata on all subsequent requests to the same domain. And I'm going to show you exactly how that works in the very next lesson.

**[10:14]** So here's the next course of action.

## 47. Read Cookies on the Server

*Unknown Instructor*

[Open the lecture](https://www.udemy.com/course/fast-api-masterclass/learn/lecture/57022177#overview)

### Transcript

**[00:00]** In the previous lesson, we defined a new `/preferences` endpoint in which the server instructed the browser to store two cookies and because they are cookies, the browser will automatically include them on every subsequent request to the same domain. And I can prove this to you directly within the Network tab. So here, after we visit `/preferences`, let's navigate to another page.

**[00:20]** For example, I'm just going to go to `/rooms`, like so. And so we're going to see the request to the `/rooms` endpoint here. Remember, a cookie is like an automated header. So where you're going to be able to see this cookie payload being sent to the server is going to be here under Request Headers. If I scroll down here, these are the headers from the request, in other words, from the client or from the browser.

**[00:43]** And here you can see there's going to be a literal `cookie` header, that is its name. And here you're going to see our two cookies, `theme` and `language`, that are going to be separated by a semicolon. But basically, they're all going to be packaged up within the singular `cookie` header and the value is simply a string with all of those pieces of data.

**[01:03]** And if we were to have more than two cookies, they would all be concatenated here together as well. And once again, this cookie payload will continue to be included on any single route we visit. So as another example here, let's go to something like `/rooms/2`. Here is that request. Once again, underneath Request Headers, we're going to see the `cookie` header with the exact same pieces of data attached.

**[01:25]** So next, let's explore a practical use case for the cookies. Let's update our root route at `/` to greet the user in their preferred language. Once the user visits the `/preferences` page, they're going to have a cookie here called `language`, set to `en` or English by default. We can read that cookie on the server on a subsequent request and then use it to customize the response that we send back to the client.

**[01:47]** So let's navigate back to VS Code. I'm going to begin by scrolling to the very top here. And from the FastAPI library, we're going to add one more import, which is `Cookie` with a capital C. And the way that I'd like for you to think about `Cookie` is, it's again, a validator function, very similar to `Query`, except it communicates that a given endpoint should parse a piece of data, not from the query parameter, but from the cookies, right?

**[02:12]** So this is an example of how the same endpoint may receive data in a wide variety of ways. It may receive a path parameter, a query parameter, it may receive cookies or headers. And by using these named constructs from FastAPI, in combination with the `Annotated` type, we can tell FastAPI exactly where it's going to parse this data from and also perform validation if we want to.

**[02:32]** So now that we have `Cookie`, let's scroll down to our route definition right here, all the way past our identity class, right here. It's kind of nice and hidden and tucked away. So here, I'm going to provide a parameter called `language`. And it may or may not be present depending on whether or not the user has visited the `/preferences` page yet.

**[02:52]** So I can mark the annotation here as string or `None` to start. And by the way, the name `language` here, of course, is coming from the actual name of the cookie that we set. So as I scroll down here, we called it `language` here, so we're going to expect the cookie key to have the exact same name of `language` when it is sent to any endpoint, including our root endpoint.

**[03:12]** Now, the problem with the current syntax is by default, FastAPI is going to assume that `language` is going to be a query parameter, right? That is the default inference. So here, we need to use `Annotated` in combination with that `Cookie` function that we imported to tell FastAPI explicitly this is a cookie. So here, I'm going to wrap my type here with `Annotated`, like so.

**[03:33]** So this type is going to be the first entry within square brackets. And my second entry is going to be the invocation of a `Cookie` function, like so. So it's the exact same syntax as `Query`, but `Cookie` here is critical because it communicates, again, where the data is coming from. And furthermore, I'm also going to provide the default value here of `None`, just to be consistent.

**[03:54]** So now, either it's going to exist and FastAPI is going to be able to parse the value for the `language` cookie, or we're going to fall back to `None`. So now, we can return a custom response. So here, let's define a `greetings` dictionary. And in here, I'm going to define three key value pairs. My three keys are going to be different languages.

**[04:13]** So for example, we can do `en` for English, and that can correspond to a value for the greeting, like, "Welcome to Rent a Room." Let's add two more here. So let's do Spanish as well, so `es` for Español. And this can be something different, like, "Bienvenido a Rent a Room." And I apologize if I am butchering the native pronunciation.

**[04:31]** And we'll do one more. We'll do `fr` for French. In here, I'm going to do "Bienvenue à Rent a Room," something like that. I'm going to actually copy over the string from my other screen because it involves a special character. Once again, the key takeaway here is not the exact string, so you can feel free to replace this with whatever you want.

**[04:50]** The key takeaway is we have our three different language options corresponding to a different greeting. So now, let's take our `greetings` dictionary. Let's invoke the `get` method on it. That allows us to provide a given key whose value we want to extract. And here, I can provide `language`. So here, I can provide Python's `or` keyword and say, if for some reason `language` is `None`, which means this will evaluate to falsy, we're going to fall back to `en`.

**[05:15]** We could probably do the exact same thing by falling back to `en` right here. This is just another way to accomplish the same result. So we're going to pass in a dictionary key to the `get` method, and it's going to return the corresponding value. I'll assign this to a variable called `greeting`, like so. And then here, of course, for the message, instead of this fixed, hard-coded string, we can now return whatever is the dynamic greeting that was derived based on the user's language preferences, which were set on the `/preferences` page.

**[05:45]** Now, granted, this is a bit of a contrived example because on the `/preferences` route, we are always setting a fixed language of English. But in the real world, that value would be dynamic. Maybe, for example, when the user is signing up for their account, they would provide that piece of data, and we would store it somewhere, and we would likely send the cookie to the browser whenever the user logs in to persist all those user preferences on the client side, and then also ensure that each stateless HTTP request can continually provide all of this user data to each endpoint for the endpoint to use.

**[06:18]** And as we mentioned previously, the browser will automatically send the cookie to every endpoint on the same domain, so we can do this exact same code in any one of our other endpoints as well. So now, let's navigate back to the browser after this is saved, and we've already visited `/preferences`. So now, if I navigate to my root route, we should have the cookie set.

**[06:38]** In here, we're going to see, of course, "Welcome to Rent a Room." But now, let's try a different example. So I'm going to go back to VS Code, and I'm going to set a different language preference on the `/preferences` route. So here, let's switch this to something like `es`. Save this. And keep in mind, we still have the old cookie within our browser, so let's see what happens.

**[06:59]** We might need to clear the old cookie, but I believe it should automatically be reset whenever we go to `/preferences`. So let's navigate here. "Preferences updated." So now, let's go back to the root route, and you're going to see, "Bienvenido a Rent a Room." Because we set a new cookie value for the `language` cookie, we set it now to be `es`.

**[07:18]** And once again, the browser then sent that cookie of `language` to every route, including the root route where the server now, FastAPI, parsed the existing value and used it to customize the dynamic string or welcome message that was sent back in the payload to the client. I also want to show you what's going to happen if we do not have the cookie set.

**[07:37]** That's totally fine because we fell back to `None` as our default argument in the parameter list, and then that's going to fall back to a key of `en`, or English, within our dictionary lookup. But just to show you here, I'm going to open up my developer tools. I'm going to go into Application and `localhost` here, and I'm going to just right-click here and select delete, and delete `theme` as well.

**[07:59]** So now we have no cookie set until we visit the `/preferences` route again. So now when I navigate back to the root route here or refresh, you'll notice we're going to fall back to a language of `en`, or English, and thus we're going to go back to "Welcome to Rent a Room." That's also a good design in the sense that an endpoint is not dependent on cookies, which is a similar practice to what we applied with query parameters where we made them optional to make our endpoints as flexible as possible.

**[08:26]** Maybe a given endpoint will need cookies for certain operations, but because they mostly contain user data and user preferences, I think it's a good idea if we rely on them if they are available, but also not have to depend on them, which is exactly how we set it up here. All right, so now in this lesson, we covered how to actually read the cookies the browser sends back to us on the server, and it's kind of an interesting symbiotic relationship because the server is the one that instructed the browser to set the cookies and save them for later, and then it is the browser that is attaching those cookies as a header, as an automated header on every subsequent request back to the server.

**[09:04]** And what I can also do is fall back just in case `language` happens to be `None`.

## 48. Use Pydantic Model for Cookies

*Unknown Instructor*

[Open the lecture](https://www.udemy.com/course/fast-api-masterclass/learn/lecture/57022179#overview)

### Transcript

**[00:00]** The next thing I want to do is perform a similar refactor in the previous section, and that is moving some of the declaration logic and validation to a Pydantic `BaseModel`. Remember, Pydantic is a data validation and transformation library, so it is not coupled to FastAPI, but we are welcome to use it to model any collection of related attributes or pieces of information.

**[00:20]** And that can include, for example, all of the cookies that our website supports. So for example, let's scroll up. I'm going to import one more thing at the very top. From the typing module built into Python, I'm going to bring in a type called `Literal`. We'll talk about what this is doing in just a moment. So down below, let's place this very close to our query params definition right here.

**[00:42]** It's going to be the exact same syntax. So I'll declare a Python class. I'm going to call it something like `AppCookies`, and the critical component here is this class is going to inherit from Pydantic's `BaseModel`. So once again, this knows nothing about the core data source. Is this data going to come from query parameters, or is it going to come from cookies or headers?

**[01:02]** Pydantic and this class doesn't care, but we are going to be able to reuse this in any situation whatsoever because we have isolated or extracted away the data validation away from the actual usage within the endpoints. So for our two cookies, or more specifically, for the two pieces of data that they represent, I'm going to declare each one of them as an attribute right here as a field.

**[01:24]** So first up is going to be `theme`, and we can certainly declare `theme` as being of type string, but a better option is going to be the `Literal` type that we just imported. So here I'm going to do `Literal`, and `Literal` allows us to specify a smaller set of possible strings. So `theme` cannot be any string whatsoever in the world.

**[01:42]** We can be more precise and say it's actually going to be a theme string. So in other words, either the literal string `dark`, or say another one might be the literal string of `light`. So this is a more specific type that limits the string to one of two possible options. The way I declare that is here I provide my square brackets, and here I provide a comma-separated list of all of the possible values for this literal.

**[02:05]** So for example, here I'll do `light`, and I'll do `dark`, and these two values are arbitrary, but they represent two possible values for my website's color theme, right? Not just any string, but either light or dark. In addition, here on the right, I can provide an equal sign, very much like in Python, and provide a default value or a default assignment for this attribute.

**[02:26]** So for example, here I can do something like `dark`. Now in case you're curious about why we chose the syntax, you are more than welcome to do something like this. You can absolutely use the `Field` function, which we used in query params down below, and declare a default of `dark`, and this accomplishes the exact same thing. But many would argue that the syntax is more verbose, and you typically are going to turn to `Field` whenever you want to add those extra validations, which you are more than welcome to add here to these attributes as well, by the way.

**[02:57]** You can declare that the value for a given theme cookie must be of a certain length, for example, or less than or greater than any kind of value. The reason we're simply going to go with the assignment `dark` is because we don't need any of those advanced features. So even though the syntax is basically the exact same, we're going to be able to get away with a slightly simpler version.

**[03:18]** So I'm simply going to assign this to `dark` right here. And similarly for the other cookie, or in other words, the other piece of data, I'll declare it as an attribute here within the `AppCookies` class that is going to be `language`. And similarly for this type, I'm also going to use `Literal`, and here within square brackets provide the possible variants, which are going to be `en`, `es`, and `fr`.

**[03:40]** And that just mirrors the example that we did a lesson ago in the root route. And here similarly, I will assign a default value of `en`. So whenever our code or FastAPI creates an instance of the `AppCookies` class, it's going to provide a given data source. And if for some reason `theme` does not exist, we're going to fall back to `dark`.

**[03:59]** And if `language` does not exist, we're going to fall back to `en`. So very similar patterns to what we did right here. Now this by itself is just a Pydantic `BaseModel`. It is a data validation class. We actually have to use it now within our actual routes. And there are two routes that I want to update. The first one is going to be our root route.

**[04:18]** So here, instead of providing string or `None` for a single `language` parameter, we would have to expand this to include the theme as well, which would create the exact same problem that we saw with query parameters in the previous section. Now we have all of our cookies collected in a single object. So here I'm just going to call this `app_cookies`.

**[04:37]** And here the type of `app_cookies` is going to be an object. It's not string or `None`. It's going to be an instance of that Pydantic `BaseModel` that we saw up above, which is `AppCookies`. So notice it's the exact same syntax that we did with our queries. The major difference here is the second value to `Annotated`. It is critical that we provide `Cookie` here, because that communicates that FastAPI should parse the values for this constructed `AppCookies` Pydantic instance from the cookies rather than the parameters.

**[05:06]** And similarly down below, wherever we use `Annotated` here, we're saying construct the values for this Pydantic class from the query parameters instead. So you have to be very careful to tell FastAPI where the data is coming from, but the data models themselves from Pydantic are reusable. That is the whole point, the separation of the routes from the actual data validation.

**[05:27]** So now here, we no longer need to provide `None`. We're always going to have an `AppCookies` instance. It's just that some fields may not have values within the cookies, which case we're going to fall back to the default assignments that we declared in the class a moment ago. And here, the only thing we need to update is now `language` is not a top level parameter, but the `app_cookies` model is.

**[05:49]** And we can access the `language` attribute on that model. And here, you can see it's going to tell us it's going to be one of these three values, `en`, `es`, and `fr`. We're going to fall back to `en`. This `en` is no longer needed, because we're now always going to have that `language` attribute populated, either from the reading of the cookie value, or if the `language` attribute does not exist, our Pydantic model will fall back to `en`.

**[06:13]** So this is no longer necessary, and that should still work. And then the other route handler that we have to update is going to be `/preferences` down below. We don't strictly have to update it, but I think it's going to be good for consistency. So here, you can see we are setting these values manually. Here, what I can do inline is actually create an instance of my `AppCookies` Pydantic model class above.

**[06:36]** So by default, this is happening automatically above in the root route, in that we provided the `Cookie` function, and we provided the type as being `AppCookies`. So thus, FastAPI takes care of the instantiation automatically. But it's just a plain, regular Python class. So we're welcome to use it inline if we want to as well. So here, I'm going to create a regular instance.

**[06:56]** And because we are not providing any additional data, which we are welcome to do here, by the way, as constructor arguments. But if we provide nothing, then we're simply going to fall back to the defaults of English as well as dark. So here, I'll assign this instance to an `app_cookies` variable, which is just an instance of the Pydantic model from above.

**[07:16]** And so here, I can simply provide the default value for a given attribute, which is going to be provided at the point of instantiation or validation. So here, I can do `app_cookies.theme`. And here, I can do `app_cookies.language`, like so. And there you have it. So now, the model is the source of truth for the attributes and the possible values that they contain.

**[07:36]** The logic remains the same. So the user still has to hit this endpoint to write these values as cookies, although we're always going to fall back to them in the Pydantic `BaseModel` anyway. And then the browser is going to send the cookies on every subsequent request. And any endpoint, in our case, we only did one, which is the root route.

**[07:55]** But any endpoint could then parse the cookies with the syntax, which you're also welcome to assign, by the way, to a dedicated variable and a dedicated type for reuse across many different routes as well. And now, any route can read those cookies and use them to customize user response or to create branches in server logic. It's whatever you want to do with it.

## 49. Header Parameters

*Unknown Instructor*

[Open the lecture](https://www.udemy.com/course/fast-api-masterclass/learn/lecture/57022181#overview)

### Transcript

**[00:00]** So next, let's come back to the complementary topic of headers. Both the client can send them on the request, and the server can send them on the response. So if you open up the network tab for any request, you're going to see a section for both the response headers from the server. Here is the key, and here is the corresponding value that the FastAPI server wanted to send back to the browser.

**[00:22]** And conversely, here are the request headers. Once again, key value pairs sent by the client on the request to the server. In fact, as we also mentioned, things like cookies are actually sent as headers behind the scenes. So headers are the transport mechanism for cookies. In fact, in the previous lesson, we saw the actual cookie name among the request headers going to our server endpoints.

**[00:44]** The only difference, of course, is that cookies are automated. So they are attached as headers every single time you make a request to the same domain. So in this lesson, I want to show you the syntax for extracting a header within a route. As you might guess, it's going to be very similar to extracting a query parameter or a cookie.

**[01:04]** We're just going to alter the value that we pass in to the `Annotated` type as the second value. Just to show you an example here, if I scroll down under the request header section, so these are the headers that are sent from the client to the server, the client, like our browser, is going to include a header called `user-agent`, which tells the server information about the computer, the operating system, the browser, etc.

**[01:28]** So we're going to be able to parse this header on any route or endpoint that we would like and do something with the data. So let's transition back to VS Code. And we're once again going to add this logic to our root route just to keep it simple. So at the very top here, let's add one more import from FastAPI.

**[01:45]** We already have `Query` and we already have `Cookie`. As you might guess, the complementary function for `Annotated` for a header is going to be `Header`, capital H. There we go. And so now back within our root route definition right here, I'm going to add one more parameter. And the way this is going to work is we're going to write the Python snake case version of the header key.

**[02:07]** So for example, as we saw in the browser a moment ago, the browser uses an interesting format that looks like this. It's technically kebab case where we have a dash or a hyphen between subsequent words and the first letter of every word is capitalized. So FastAPI will automatically handle the conversion of this format of this key or label or header name to a complementary parameter like `user_agent`.

**[02:30]** But we have to make sure that the actual characters match exactly as they are, right? So if we placed, for example, an extra Z here, then FastAPI is not going to be able to understand the connection between the two. And furthermore, we also have to explicitly tell FastAPI that `user_agent` is going to be a header rather than, say, a cookie or a query parameter.

**[02:51]** So once we tell FastAPI that `user_agent` is a header, it's going to look at all these names, match them by their casing, and transform the key here into this parameter. And then, of course, the parameter's actual argument will be the value for this header within the actual function body. So here, within the `root` function, let's add `user_agent`.

**[03:11]** And once again, for its type, I'm going to say `Annotated`. And provide square brackets. Technically, the user agent will always be provided by a browser, but it may not always be provided depending on the client that is making the request. So technically, I'm going to annotate this type as string or `None`. There is a possibility that the requesting client does not include this exact header.

**[03:33]** So I'm going to make this type string or `None`. And then, very importantly, as a second value here, we need to use the `Header` function that we imported, like so. And here, I'm also going to define the default value of `None`. And once again, these two lines offer a perfect example of exactly why we use `Annotated` in combination with these additional functions from FastAPI.

**[03:55]** Because we're telling FastAPI where to get each respective piece of data. So now, FastAPI knows to look for the entries that populate the `AppCookies` Pydantic model based on the cookies, which themselves are coming from the specific cookie header. And then, for `user_agent`, FastAPI knows, with this logic right here, to look for a header name of `user-agent` because we told it that it's going to be a header.

**[04:18]** So now, we're going to be able to have both of these pieces of information. Just to keep things super simple, all I'm going to do with that header is I'm going to send it back as part of my client response. So here, I'm going to add a `user_agent` key. Here, the name doesn't matter. It's up to me whatever I want to return.

**[04:36]** So here, I'm going to tell the user exactly what their user agent is. Once again, this is just their browser information and computer information and so on. This is really the most important detail here. So now, we can navigate back to our app in the browser. And here, I'm going to, once again, refresh the route. And as you can see here, we're going to see the `user_agent` response.

**[04:58]** And this value was parsed from the header. So here, just to walk through the flow one more time, I'm going to click here. If we look at our request headers, the ones that came from the browser to the server, here is `User-Agent` in its normal spelling. We declared this header parameter within our route handler. So FastAPI knew to look among the request headers for a name of `user-agent`.

**[05:20]** It was able to match the characters and then transform the value here of `Mozilla/5.0`, et cetera, to be the actual argument for that `user_agent` parameter, which we used within the body of the function as the value on this dictionary key. So the key takeaway here is on the server, we were able to read the header. Obviously, the most typical use case of a header is not simply going to be to return it on the payload to the user.

**[05:45]** We're actually going to be doing something logical on the server, maybe some kind of conditional logic based on whatever the value is for a given header. This, again, is all just metadata being sent from the client, but it just goes to show that we're able to read a header, much like we can a cookie, much like we can a query parameter, all by using the exact same `Annotated` syntax and designating where FastAPI should be reading that value from.

## 50. Use Pydantic Model for Headers

*Unknown Instructor*

[Open the lecture](https://www.udemy.com/course/fast-api-masterclass/learn/lecture/57022183#overview)

### Transcript

**[00:00]** but you are more than welcome to use a Pydantic `BaseModel`, a data validation model, to model your app headers as well, right? You don't have to, you can write out each parameter by itself within a given route handler and declare the `Annotated` type with the `Header` function, but you can also extract all of your headers to a reusable Pydantic `BaseModel`, apply all of the usual validations if you want to, things like `min_length` or max value and so on.

**[00:25]** Just to show you an equivalent example to what we did in the previous lesson, here, once again, I'll declare a separate Pydantic class, it's going to be a plain Python class, I'm going to call it `AppHeaders`, and it's going to inherit from `BaseModel`. Once again, this is fully decoupled from FastAPI, it doesn't know anything about where the data is going to be populated from, it just knows the fields or the attributes and how to validate them if you want to add that validation. So here, I'm similarly going to add a `user_agent` field and I'll set its type as string or `None`. That's all we need for the basics of typing and type coercion. Once again, if you want to perform additional validation, you can assign the return value of the `Field` function and add whatever validation you want, say `min_length` or whatever else you want to find, but I'm going to keep it simple and just declare the type, like so. So now we can have all of our headers from the browser captured within its own class. And then later on, maybe you create a complementary Pydantic class for the response headers as well. So now down below, we can use this in our root route. So right here, instead of having a specific parameter just for one of the headers, I'll declare a parameter for all of the headers, maybe I'll just call them something like `headers`. And once again here, for `Annotated`, for the actual type, we're going to provide the `AppHeaders` class from above. And then very critically, I have to tell FastAPI that the data to populate the `AppHeaders` class is going to come from the headers, like so. So now we capture all of our headers and all of our cookies within these complementary Pydantic models. You can always expand these models as well. And so all we need to change here, of course, is to do `headers`. In fact, let's rename this to `app_headers` just for consistency with the parameter above. So now we can do `app_headers.user_agent` because it is an accessible attribute on the object. And there we have it. So now I'm going to save this and return back to the browser, refresh, we get the exact same result. Once again, as with everything else in FastAPI, we're using Pydantic for data validation. And then at the route handler level, we are specifying where the data or the attributes for that given model is going to be populated from.
